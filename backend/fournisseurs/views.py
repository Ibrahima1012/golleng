from rest_framework import viewsets, permissions, filters

from comptes.permissions import EstProprietaireOuGerant

from .models import Fournisseur
from .serializers import FournisseurSerializer


class FournisseurViewSet(viewsets.ModelViewSet):

    queryset = Fournisseur.objects.all()
    serializer_class = FournisseurSerializer

    permission_classes = [
        permissions.IsAuthenticated,
        EstProprietaireOuGerant,
    ]

    filter_backends = [
        filters.SearchFilter
    ]

    search_fields = [
        'nom',
        'telephone'
    ]

    def get_queryset(self):
        user = self.request.user

        if user.boutique:
            return self.queryset.filter(
                boutique=user.boutique
            )

        return self.queryset.none()

    def perform_create(self, serializer):
        serializer.save(
            boutique=self.request.user.boutique
        )