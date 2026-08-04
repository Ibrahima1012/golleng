from django.db import transaction
from rest_framework import viewsets, permissions
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import Achat
from .serializers import AchatSerializer, AchatCreationSerializer


class AchatViewSet(viewsets.ModelViewSet):
    queryset = Achat.objects.prefetch_related(
        'lignes'
    ).select_related(
        'fournisseur',
        'utilisateur'
    )

    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.boutique:
            return self.queryset.filter(boutique=user.boutique)
        return self.queryset.none()

    def get_serializer_class(self):
        if self.action == 'create':
            return AchatCreationSerializer
        return AchatSerializer

    def get_serializer_context(self):
        return {'request': self.request}

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        achat = serializer.save()
        return Response(AchatSerializer(achat).data, status=201)
    @action(detail=True, methods=['post'])
    @transaction.atomic
    def corriger_paiement(self, request, pk=None):
        from activites.utils import enregistrer_activite
        from comptes.permissions import EstProprietaireOuGerant

        permission = EstProprietaireOuGerant()
        if not permission.has_permission(request, self):
            return Response(
                {
                    'erreur': (
                        "Seuls les gérants et propriétaires peuvent "
                        "corriger un paiement."
                    )
                },
                status=403
            )

        achat = self.get_object()
        nouveau_montant_paye = request.data.get('montant_paye')

        try:
            nouveau_montant_paye = float(nouveau_montant_paye)
        except (TypeError, ValueError):
            return Response(
                {'erreur': 'Montant invalide.'},
                status=400
            )

        if (
            nouveau_montant_paye < 0 or
            nouveau_montant_paye > float(achat.montant_total)
        ):
            return Response(
                {
                    'erreur': (
                        f"Le montant doit être entre 0 et "
                        f"{achat.montant_total} F."
                    )
                },
                status=400
            )

        ancien_montant = achat.montant_paye

        achat.montant_paye = nouveau_montant_paye
        achat.montant_restant = (
            float(achat.montant_total) - nouveau_montant_paye
        )

        if achat.montant_restant <= 0:
            achat.montant_restant = 0
            achat.statut_paiement = Achat.StatutPaiement.PAYE
        elif nouveau_montant_paye > 0:
            achat.statut_paiement = Achat.StatutPaiement.PARTIEL
        else:
            achat.statut_paiement = Achat.StatutPaiement.IMPAYE

        achat.save()

        enregistrer_activite(
            request.user.boutique,
            request.user,
            'ACHAT',
            (
                f"Correction du paiement sur {achat.numero_achat} : "
                f"{ancien_montant} F → {nouveau_montant_paye} F"
            )
        )

        return Response(AchatSerializer(achat).data)
    @action(detail=True, methods=['post'])
    @transaction.atomic
    def ajouter_paiement(self, request, pk=None):
        """
        Enregistre un paiement complémentaire sur un achat existant
        (ex : le commerçant revient compléter une dette fournisseur).
        """
        achat = self.get_object()

        if achat.statut_paiement == Achat.StatutPaiement.PAYE:
            return Response(
                {'erreur': 'Cet achat est déjà entièrement payé.'},
                status=400
            )

        montant = request.data.get('montant')

        try:
            montant = float(montant)
        except (TypeError, ValueError):
            return Response(
                {'erreur': 'Montant invalide.'},
                status=400
            )

        if montant <= 0:
            return Response(
                {'erreur': 'Le montant doit être positif.'},
                status=400
            )

        if montant > float(achat.montant_restant):
            return Response(
                {
                    'erreur': (
                        f"Le montant dépasse le solde restant "
                        f"({achat.montant_restant} F)."
                    )
                },
                status=400
            )

        achat.montant_paye = float(achat.montant_paye) + montant
        achat.montant_restant = float(achat.montant_total) - achat.montant_paye

        if achat.montant_restant <= 0:
            achat.montant_restant = 0
            achat.statut_paiement = Achat.StatutPaiement.PAYE
        else:
            achat.statut_paiement = Achat.StatutPaiement.PARTIEL

        achat.save()

        from activites.utils import enregistrer_activite

        enregistrer_activite(
            request.user.boutique,
            request.user,
            'ACHAT',
            f"Paiement complémentaire de {montant} F sur l'achat {achat.numero_achat}"
        )
        

        return Response(AchatSerializer(achat).data)