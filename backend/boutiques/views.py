from rest_framework import viewsets, permissions
from comptes.permissions import EstProprietaireOuGerant

from .models import Boutique
from .serializers import BoutiqueSerializer


class BoutiqueViewSet(viewsets.ModelViewSet):
    """
    Un utilisateur ne peut voir/modifier QUE sa propre boutique.
    """

    serializer_class = BoutiqueSerializer

    permission_classes = [
        permissions.IsAuthenticated,
        EstProprietaireOuGerant,
    ]

    def get_queryset(self):
        user = self.request.user

        if user.boutique:
            return Boutique.objects.filter(
                id=user.boutique.id
            )

        return Boutique.objects.none()