from django.db import models
from produits.models import Produit
from django.conf import settings


class Stock(models.Model):
    """
    Représente la quantité actuelle en stock d'un produit.
    Une seule ligne de stock par produit (mise à jour à chaque mouvement).
    """
    produit = models.OneToOneField(Produit, on_delete=models.CASCADE, related_name='stock')
    quantite = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    date_modification = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.produit.nom} : {self.quantite}"

    @property
    def en_alerte(self):
        return self.quantite <= self.produit.seuil_alerte

    class Meta:
        verbose_name = "Stock"
        verbose_name_plural = "Stocks"


class MouvementStock(models.Model):
    """
    Historique de TOUS les mouvements de stock (traçabilité complète).
    Permet de savoir pourquoi un stock a changé (vente, achat, ajustement manuel...).
    """
    class TypeMouvement(models.TextChoices):
        ENTREE_ACHAT = 'ENTREE_ACHAT', 'Entrée (achat)'
        SORTIE_VENTE = 'SORTIE_VENTE', 'Sortie (vente)'
        AJUSTEMENT_POSITIF = 'AJUSTEMENT_POSITIF', 'Ajustement positif'
        AJUSTEMENT_NEGATIF = 'AJUSTEMENT_NEGATIF', 'Ajustement négatif'
        RETOUR_CLIENT = 'RETOUR_CLIENT', 'Retour client'

    produit = models.ForeignKey(Produit, on_delete=models.CASCADE, related_name='mouvements')
    type_mouvement = models.CharField(max_length=25, choices=TypeMouvement.choices)
    quantite = models.DecimalField(max_digits=12, decimal_places=2)
    quantite_avant = models.DecimalField(max_digits=12, decimal_places=2)
    quantite_apres = models.DecimalField(max_digits=12, decimal_places=2)
    motif = models.CharField(max_length=255, blank=True, null=True)

    utilisateur = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name='mouvements_stock'
    )
    date_mouvement = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.get_type_mouvement_display()} - {self.produit.nom} ({self.quantite})"

    class Meta:
        verbose_name = "Mouvement de stock"
        verbose_name_plural = "Mouvements de stock"
        ordering = ['-date_mouvement']