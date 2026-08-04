from django.db import models
from django.conf import settings


class JournalActivite(models.Model):
    """ Trace toute action importante effectuée par un utilisateur, pour audit et sécurité. """

    class TypeAction(models.TextChoices):
        CONNEXION = 'CONNEXION', 'Connexion'
        VENTE = 'VENTE', 'Vente créée'
        ANNULATION_VENTE = 'ANNULATION_VENTE', 'Vente annulée'
        ACHAT = 'ACHAT', 'Achat créé'
        PRODUIT_CREE = 'PRODUIT_CREE', 'Produit créé'
        PRODUIT_MODIFIE = 'PRODUIT_MODIFIE', 'Produit modifié'
        PRODUIT_SUPPRIME = 'PRODUIT_SUPPRIME', 'Produit supprimé'
        AJUSTEMENT_STOCK = 'AJUSTEMENT_STOCK', 'Ajustement de stock'
        UTILISATEUR_CREE = 'UTILISATEUR_CREE', 'Utilisateur créé'
        UTILISATEUR_MODIFIE = 'UTILISATEUR_MODIFIE', 'Utilisateur modifié'

    boutique = models.ForeignKey('boutiques.Boutique', on_delete=models.CASCADE, related_name='activites')
    utilisateur = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name='activites')
    type_action = models.CharField(max_length=30, choices=TypeAction.choices)
    description = models.CharField(max_length=255)
    date_action = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.get_type_action_display()} — {self.description}"

    class Meta:
        verbose_name = "Activité"
        verbose_name_plural = "Activités"
        ordering = ['-date_action']