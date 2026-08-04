from rest_framework import viewsets, permissions
from rest_framework.views import APIView
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Sum, F
from django.utils import timezone
from django.db import transaction

from .models import Vente, LigneVente, Paiement
from .serializers import VenteSerializer, VenteCreationSerializer
from stocks.models import Stock, MouvementStock
from comptes.permissions import EstProprietaireOuGerant


class VenteViewSet(viewsets.ModelViewSet):
    queryset = Vente.objects.prefetch_related('lignes', 'paiements').select_related('client', 'utilisateur')
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.boutique:
            return self.queryset.filter(boutique=user.boutique)
        return self.queryset.none()

    def get_serializer_class(self):
        if self.action == 'create':
            return VenteCreationSerializer
        return VenteSerializer

    def get_serializer_context(self):
        return {'request': self.request}

    def create(self, request, *args, **kwargs):
        from activites.utils import enregistrer_activite
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        vente = serializer.save()
        enregistrer_activite(
            request.user.boutique, request.user, 'VENTE',
            f"Vente {vente.numero_facture} — {vente.montant_total} F"
        )
        return Response(VenteSerializer(vente).data, status=201)

    @action(detail=True, methods=['post'])
    @transaction.atomic
    def annuler(self, request, pk=None):
        """ Annule une vente : remet le stock, trace le retour. """
        from activites.utils import enregistrer_activite
        vente = self.get_object()

        if vente.statut == Vente.Statut.ANNULEE:
            return Response({'erreur': 'Cette vente est déjà annulée.'}, status=400)

        motif = request.data.get('motif', '').strip()
        if not motif:
            return Response({'erreur': 'Un motif est obligatoire pour annuler une vente.'}, status=400)

        for ligne in vente.lignes.select_related('produit'):
            stock, _ = Stock.objects.get_or_create(produit=ligne.produit)
            quantite_avant = stock.quantite
            stock.quantite += ligne.quantite
            stock.save()

            MouvementStock.objects.create(
                produit=ligne.produit,
                type_mouvement='RETOUR_CLIENT',
                quantite=ligne.quantite,
                quantite_avant=quantite_avant,
                quantite_apres=stock.quantite,
                motif=f"Annulation vente {vente.numero_facture} — {motif}",
                utilisateur=request.user,
            )

        vente.statut = Vente.Statut.ANNULEE
        vente.motif_annulation = motif
        vente.date_annulation = timezone.now()
        vente.montant_restant = 0
        vente.save()

        enregistrer_activite(
            request.user.boutique, request.user, 'ANNULATION_VENTE',
            f"Vente {vente.numero_facture} annulée — motif : {motif}"
        )

        return Response(VenteSerializer(vente).data)

    @action(detail=True, methods=['post'])
    @transaction.atomic
    def ajouter_paiement(self, request, pk=None):
        """ Ajoute un paiement complémentaire (client qui revient compléter une dette). """
        from activites.utils import enregistrer_activite
        vente = self.get_object()

        if vente.statut == Vente.Statut.ANNULEE:
            return Response({'erreur': 'Cette vente a été annulée.'}, status=400)
        if vente.statut_paiement == Vente.StatutPaiement.PAYE:
            return Response({'erreur': 'Cette vente est déjà entièrement payée.'}, status=400)

        montant = request.data.get('montant')
        mode_paiement = request.data.get('mode_paiement', 'ESPECES')
        try:
            montant = float(montant)
        except (TypeError, ValueError):
            return Response({'erreur': 'Montant invalide.'}, status=400)

        if montant <= 0:
            return Response({'erreur': 'Le montant doit être positif.'}, status=400)
        if montant > float(vente.montant_restant):
            return Response({'erreur': f"Le montant dépasse le solde restant ({vente.montant_restant} F)."}, status=400)

        Paiement.objects.create(vente=vente, montant=montant, mode_paiement=mode_paiement)

        vente.montant_paye = float(vente.montant_paye) + montant
        vente.montant_restant = float(vente.montant_total) - vente.montant_paye

        if vente.montant_restant <= 0:
            vente.montant_restant = 0
            vente.statut_paiement = Vente.StatutPaiement.PAYE
        else:
            vente.statut_paiement = Vente.StatutPaiement.PARTIEL

        vente.save()

        enregistrer_activite(
            request.user.boutique, request.user, 'VENTE',
            f"Paiement complémentaire de {montant} F sur la vente {vente.numero_facture}"
        )
        return Response(VenteSerializer(vente).data)

    @action(detail=True, methods=['post'])
    @transaction.atomic
    def corriger_paiement(self, request, pk=None):
        """ Corrige le montant payé (erreur de saisie). Réservé Gérant/Propriétaire. """
        from activites.utils import enregistrer_activite

        permission = EstProprietaireOuGerant()
        if not permission.has_permission(request, self):
            return Response({'erreur': "Seuls les gérants et propriétaires peuvent corriger un paiement."}, status=403)

        vente = self.get_object()
        if vente.statut == Vente.Statut.ANNULEE:
            return Response({'erreur': 'Cette vente a été annulée.'}, status=400)

        nouveau_montant_paye = request.data.get('montant_paye')
        try:
            nouveau_montant_paye = float(nouveau_montant_paye)
        except (TypeError, ValueError):
            return Response({'erreur': 'Montant invalide.'}, status=400)

        if nouveau_montant_paye < 0 or nouveau_montant_paye > float(vente.montant_total):
            return Response({'erreur': f"Le montant doit être entre 0 et {vente.montant_total} F."}, status=400)

        ancien_montant = vente.montant_paye
        vente.montant_paye = nouveau_montant_paye
        vente.montant_restant = float(vente.montant_total) - nouveau_montant_paye

        if vente.montant_restant <= 0:
            vente.montant_restant = 0
            vente.statut_paiement = Vente.StatutPaiement.PAYE
        elif nouveau_montant_paye > 0:
            vente.statut_paiement = Vente.StatutPaiement.PARTIEL
        else:
            vente.statut_paiement = Vente.StatutPaiement.IMPAYE

        vente.save()

        enregistrer_activite(
            request.user.boutique, request.user, 'VENTE',
            f"Correction du paiement sur {vente.numero_facture} : {ancien_montant} F → {nouveau_montant_paye} F"
        )
        return Response(VenteSerializer(vente).data)

    @action(detail=False, methods=['get'])
    def creances(self, request):
        """ Liste des ventes non entièrement payées (crédits en cours). """
        ventes = self.get_queryset().filter(
            statut='VALIDEE',
            statut_paiement__in=['PARTIEL', 'IMPAYE']
        ).order_by('-montant_restant')

        total_creances = ventes.aggregate(total=Sum('montant_restant'))['total'] or 0

        return Response({
            'total_creances': float(total_creances),
            'nombre_clients': ventes.exclude(client__isnull=True).values('client').distinct().count(),
            'ventes': VenteSerializer(ventes, many=True).data,
        })


class StatistiquesDashboardView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        boutique = request.user.boutique
        if not boutique:
            return Response({'erreur': 'Aucune boutique associée'}, status=400)

        maintenant = timezone.now()
        debut_jour = maintenant.replace(hour=0, minute=0, second=0, microsecond=0)
        debut_mois = maintenant.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        debut_annee = maintenant.replace(month=1, day=1, hour=0, minute=0, second=0, microsecond=0)

        # ⚠️ Exclut les ventes annulées de tous les calculs financiers
        ventes_boutique = Vente.objects.filter(boutique=boutique).exclude(statut='ANNULEE')

        ca_jour = ventes_boutique.filter(date_vente__gte=debut_jour).aggregate(total=Sum('montant_total'))['total'] or 0
        ca_mois = ventes_boutique.filter(date_vente__gte=debut_mois).aggregate(total=Sum('montant_total'))['total'] or 0
        ca_annee = ventes_boutique.filter(date_vente__gte=debut_annee).aggregate(total=Sum('montant_total'))['total'] or 0
        nombre_ventes_jour = ventes_boutique.filter(date_vente__gte=debut_jour).count()

        from stocks.models import Stock
        stocks_boutique = Stock.objects.filter(produit__boutique=boutique).select_related('produit')
        produits_en_alerte = [
            {'id': s.produit.id, 'nom': s.produit.nom, 'quantite': float(s.quantite), 'seuil': s.produit.seuil_alerte}
            for s in stocks_boutique if s.quantite <= s.produit.seuil_alerte
        ]

        total_creances = ventes_boutique.filter(
            statut_paiement__in=['PARTIEL', 'IMPAYE']
        ).aggregate(total=Sum('montant_restant'))['total'] or 0

        return Response({
            'ca_jour': float(ca_jour), 'ca_mois': float(ca_mois), 'ca_annee': float(ca_annee),
            'nombre_ventes_jour': nombre_ventes_jour,
            'nombre_produits_en_alerte': len(produits_en_alerte),
            'produits_en_alerte': produits_en_alerte,
            'total_creances': float(total_creances),
            'devise': boutique.devise_principale,
        })


class RapportVentesView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        boutique = request.user.boutique
        date_debut = request.query_params.get('date_debut')
        date_fin = request.query_params.get('date_fin')

        ventes = Vente.objects.filter(boutique=boutique).exclude(statut='ANNULEE')
        if date_debut:
            ventes = ventes.filter(date_vente__date__gte=date_debut)
        if date_fin:
            ventes = ventes.filter(date_vente__date__lte=date_fin)

        top_produits = LigneVente.objects.filter(vente__in=ventes).values('produit__nom').annotate(
            quantite_totale=Sum('quantite'), chiffre_affaires=Sum('sous_total')
        ).order_by('-chiffre_affaires')[:10]

        return Response({
            'nombre_ventes': ventes.count(),
            'chiffre_affaires_total': float(ventes.aggregate(t=Sum('montant_total'))['t'] or 0),
            'total_encaisse': float(ventes.aggregate(t=Sum('montant_paye'))['t'] or 0),
            'total_creances': float(ventes.aggregate(t=Sum('montant_restant'))['t'] or 0),
            'top_produits': list(top_produits),
        })