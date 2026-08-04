from django.db import models
from django.conf import settings
from boutiques.models import Boutique
from produits.models import Produit
from clients.models import Client


class Vente(models.Model):
    """ Une vente = une facture/reçu, avec plusieurs lignes de produits. """

    class StatutPaiement(models.TextChoices):
        PAYE = 'PAYE', 'Payé'
        PARTIEL = 'PARTIEL', 'Partiellement payé'
        IMPAYE = 'IMPAYE', 'Impayé (crédit)'

    class Statut(models.TextChoices):
        VALIDEE = 'VALIDEE', 'Validée'
        ANNULEE = 'ANNULEE', 'Annulée'

    boutique = models.ForeignKey(
        Boutique,
        on_delete=models.CASCADE,
        related_name='ventes'
    )

    client = models.ForeignKey(
        Client,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='ventes'
    )

    utilisateur = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='ventes_effectuees'
    )

    numero_facture = models.CharField(
        max_length=30,
        unique=True,
        verbose_name="N° Facture/Reçu"
    )

    montant_total = models.DecimalField(
        max_digits=14,
        decimal_places=2,
        default=0
    )

    montant_paye = models.DecimalField(
        max_digits=14,
        decimal_places=2,
        default=0
    )

    montant_restant = models.DecimalField(
        max_digits=14,
        decimal_places=2,
        default=0
    )

    statut_paiement = models.CharField(
        max_length=10,
        choices=StatutPaiement.choices,
        default=StatutPaiement.PAYE
    )

    # ===========================
    # Statut de la vente
    # ===========================
    statut = models.CharField(
        max_length=10,
        choices=Statut.choices,
        default=Statut.VALIDEE
    )

    motif_annulation = models.CharField(
        max_length=255,
        blank=True,
        null=True
    )

    date_annulation = models.DateTimeField(
        null=True,
        blank=True
    )

    date_vente = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Facture {self.numero_facture}"

    class Meta:
        verbose_name = "Vente"
        verbose_name_plural = "Ventes"
        ordering = ['-date_vente']


class LigneVente(models.Model):
    """ Chaque produit vendu dans une vente (une ligne de la facture). """

    vente = models.ForeignKey(
        Vente,
        on_delete=models.CASCADE,
        related_name='lignes'
    )

    produit = models.ForeignKey(
        Produit,
        on_delete=models.PROTECT,
        related_name='lignes_vente'
    )

    quantite = models.DecimalField(
        max_digits=12,
        decimal_places=2
    )

    prix_unitaire = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        verbose_name="Prix unitaire au moment de la vente"
    )

    sous_total = models.DecimalField(
        max_digits=14,
        decimal_places=2
    )

    def __str__(self):
        return f"{self.produit.nom} x{self.quantite}"

    class Meta:
        verbose_name = "Ligne de vente"
        verbose_name_plural = "Lignes de vente"


class Paiement(models.Model):
    """ Paiements liés à une vente (permet paiements partiels/multiples). """

    class ModePaiement(models.TextChoices):
        ESPECES = 'ESPECES', 'Espèces'
        MOBILE_MONEY = 'MOBILE_MONEY', 'Mobile Money'
        CARTE = 'CARTE', 'Carte bancaire'
        VIREMENT = 'VIREMENT', 'Virement'
        CREDIT = 'CREDIT', 'Crédit / À crédit'

    vente = models.ForeignKey(
        Vente,
        on_delete=models.CASCADE,
        related_name='paiements'
    )

    montant = models.DecimalField(
        max_digits=14,
        decimal_places=2
    )

    mode_paiement = models.CharField(
        max_length=20,
        choices=ModePaiement.choices,
        default=ModePaiement.ESPECES
    )

    date_paiement = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return f"{self.montant} ({self.get_mode_paiement_display()})"

    class Meta:
        verbose_name = "Paiement"
        verbose_name_plural = "Paiements"