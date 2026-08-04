from rest_framework import viewsets, permissions, filters
from django_filters.rest_framework import DjangoFilterBackend

from comptes.permissions import EstProprietaireOuGerant

from .models import Categorie, Marque, Unite, Produit
from .serializers import (
    CategorieSerializer,
    MarqueSerializer,
    UniteSerializer,
    ProduitSerializer,
)


class BaseBoutiqueViewSet(viewsets.ModelViewSet):
    """
    ViewSet de base : filtre automatiquement les données pour ne montrer
    QUE celles de la boutique de l'utilisateur connecté
    (sécurité multi-boutiques).
    """

    permission_classes = [
        permissions.IsAuthenticated,
        EstProprietaireOuGerant,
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


class CategorieViewSet(BaseBoutiqueViewSet):
    queryset = Categorie.objects.all()
    serializer_class = CategorieSerializer


class MarqueViewSet(BaseBoutiqueViewSet):
    queryset = Marque.objects.all()
    serializer_class = MarqueSerializer


class UniteViewSet(BaseBoutiqueViewSet):
    queryset = Unite.objects.all()
    serializer_class = UniteSerializer


class ProduitViewSet(BaseBoutiqueViewSet):
    queryset = Produit.objects.select_related(
        'categorie',
        'marque',
        'unite',
        'stock'
    ).all()

    serializer_class = ProduitSerializer

    filter_backends = [
        DjangoFilterBackend,
        filters.SearchFilter,
    ]

    filterset_fields = [
        'categorie',
        'marque',
        'actif',
    ]

    search_fields = [
        'nom',
        'code_barre',
        'reference',
    ]

    def perform_create(self, serializer):
        from activites.utils import enregistrer_activite

        produit = serializer.save(
            boutique=self.request.user.boutique
        )

        enregistrer_activite(
            self.request.user.boutique,
            self.request.user,
            'PRODUIT_CREE',
            f"Produit créé : {produit.nom}"
        )

    def perform_update(self, serializer):
        from activites.utils import enregistrer_activite

        produit = serializer.save()

        enregistrer_activite(
            self.request.user.boutique,
            self.request.user,
            'PRODUIT_MODIFIE',
            f"Produit modifié : {produit.nom}"
        )

    def perform_destroy(self, instance):
        from activites.utils import enregistrer_activite

        nom = instance.nom

        enregistrer_activite(
            self.request.user.boutique,
            self.request.user,
            'PRODUIT_SUPPRIME',
            f"Produit supprimé : {nom}"
        )

        instance.delete()