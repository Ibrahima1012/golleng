from django.contrib.auth.models import AbstractUser
from django.db import models


class Utilisateur(AbstractUser):
    """
    Utilisateur personnalisé de Golleng.
    Chaque utilisateur appartient à une boutique et a un rôle précis.
    """
    class Role(models.TextChoices):
        PROPRIETAIRE = 'PROPRIETAIRE', 'Propriétaire'
        GERANT = 'GERANT', 'Gérant'
        CAISSIER = 'CAISSIER', 'Caissier'

    role = models.CharField(
        max_length=20,
        choices=Role.choices,
        default=Role.CAISSIER,
        verbose_name="Rôle"
    )
    telephone = models.CharField(max_length=20, blank=True, null=True)
    boutique = models.ForeignKey(
        'boutiques.Boutique',
        on_delete=models.CASCADE,
        related_name='utilisateurs',
        null=True,
        blank=True,
        verbose_name="Boutique"
    )
    actif = models.BooleanField(default=True, verbose_name="Compte actif")
    date_creation = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.username} ({self.get_role_display()})"

    class Meta:
        verbose_name = "Utilisateur"
        verbose_name_plural = "Utilisateurs"