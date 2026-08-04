from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db import transaction
from produits.models import Produit
from .models import Stock, MouvementStock
from .serializers import StockSerializer, MouvementStockSerializer, AjustementStockSerializer


class StockViewSet(viewsets.ModelViewSet):
    queryset = Stock.objects.select_related('produit').all()
    serializer_class = StockSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.boutique:
            return self.queryset.filter(produit__boutique=user.boutique)
        return self.queryset.none()

    @action(detail=False, methods=['get'])
    def alertes(self, request):
        """ GET /api/stocks/liste/alertes/ -> produits en dessous du seuil """
        stocks = self.get_queryset()
        en_alerte = [s for s in stocks if s.en_alerte]
        serializer = self.get_serializer(en_alerte, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['post'])
    @transaction.atomic
    def ajuster(self, request):
        """ POST /api/stocks/liste/ajuster/ -> ajustement manuel avec traçabilité """
        serializer = AjustementStockSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        try:
            produit = Produit.objects.get(id=data['produit_id'], boutique=request.user.boutique)
        except Produit.DoesNotExist:
            return Response({'erreur': 'Produit introuvable'}, status=status.HTTP_404_NOT_FOUND)

        stock, _ = Stock.objects.get_or_create(produit=produit)
        quantite_avant = stock.quantite

        if data['type_ajustement'] == 'AJUSTEMENT_POSITIF':
            stock.quantite += data['quantite']
        else:
            stock.quantite -= data['quantite']
        stock.save()

        MouvementStock.objects.create(
            produit=produit,
            type_mouvement=data['type_ajustement'],
            quantite=data['quantite'],
            quantite_avant=quantite_avant,
            quantite_apres=stock.quantite,
            motif=data['motif'],
            utilisateur=request.user,
        )

        return Response(StockSerializer(stock).data, status=status.HTTP_200_OK)


class MouvementStockViewSet(viewsets.ReadOnlyModelViewSet):
    """ Historique en LECTURE SEULE (jamais modifié manuellement, sécurité/traçabilité) """
    queryset = MouvementStock.objects.select_related('produit', 'utilisateur').all()
    serializer_class = MouvementStockSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.boutique:
            return self.queryset.filter(produit__boutique=user.boutique)
        return self.queryset.none()