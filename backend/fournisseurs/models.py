from django.db import models
from boutiques.models import Boutique


class Fournisseur(models.Model):
    boutique = models.ForeignKey(Boutique, on_delete=models.CASCADE, related_name='fournisseurs')
    nom = models.CharField(max_length=150)
    telephone = models.CharField(max_length=20, blank=True, null=True)
    email = models.EmailField(blank=True, null=True)
    adresse = models.CharField(max_length=255, blank=True, null=True)

    date_creation = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.nom

    class Meta:
        verbose_name = "Fournisseur"
        verbose_name_plural = "Fournisseurs"