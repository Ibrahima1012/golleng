from django.db import models
from django.conf import settings
from boutiques.models import Boutique
from produits.models import Produit
from fournisseurs.models import Fournisseur


class Achat(models.Model):
    """ Un achat = une commande/facture fournisseur avec plusieurs produits. """

    class StatutPaiement(models.TextChoices):
        PAYE = 'PAYE', 'Payé'
        PARTIEL = 'PARTIEL', 'Partiellement payé'
        IMPAYE = 'IMPAYE', 'Impayé'

    boutique = models.ForeignKey(Boutique, on_delete=models.CASCADE, related_name='achats')
    fournisseur = models.ForeignKey(Fournisseur, on_delete=models.SET_NULL, null=True, related_name='achats')
    utilisateur = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name='achats_effectues'
    )

    numero_achat = models.CharField(max_length=30, unique=True, verbose_name="N° Bon d'achat")

    montant_total = models.DecimalField(max_digits=14, decimal_places=2, default=0)
    montant_paye = models.DecimalField(max_digits=14, decimal_places=2, default=0)
    montant_restant = models.DecimalField(max_digits=14, decimal_places=2, default=0)

    statut_paiement = models.CharField(
        max_length=10, choices=StatutPaiement.choices, default=StatutPaiement.PAYE
    )

    date_achat = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Achat {self.numero_achat}"

    class Meta:
        verbose_name = "Achat"
        verbose_name_plural = "Achats"
        ordering = ['-date_achat']


class LigneAchat(models.Model):
    achat = models.ForeignKey(Achat, on_delete=models.CASCADE, related_name='lignes')
    produit = models.ForeignKey(Produit, on_delete=models.PROTECT, related_name='lignes_achat')

    quantite = models.DecimalField(max_digits=12, decimal_places=2)
    prix_unitaire = models.DecimalField(max_digits=12, decimal_places=2, verbose_name="Prix d'achat unitaire")
    sous_total = models.DecimalField(max_digits=14, decimal_places=2)

    def __str__(self):
        return f"{self.produit.nom} x{self.quantite}"

    class Meta:
        verbose_name = "Ligne d'achat"
        verbose_name_plural = "Lignes d'achat"