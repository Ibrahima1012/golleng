from rest_framework import viewsets, permissions, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Client
from .serializers import ClientSerializer


class ClientViewSet(viewsets.ModelViewSet):
    queryset = Client.objects.all()
    serializer_class = ClientSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [filters.SearchFilter]
    search_fields = ['nom', 'telephone']

    def get_queryset(self):
        user = self.request.user
        if user.boutique:
            return self.queryset.filter(boutique=user.boutique)
        return self.queryset.none()

    def perform_create(self, serializer):
        serializer.save(boutique=self.request.user.boutique)

    @action(detail=True, methods=['get'])
    def historique(self, request, pk=None):
        """ GET /api/clients/liste/{id}/historique/ -> historique d'achats du client """
        client = self.get_object()
        from ventes.serializers import VenteSerializer
        ventes = client.ventes.all().order_by('-date_vente')
        return Response(VenteSerializer(ventes, many=True).data)