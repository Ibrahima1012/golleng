from django.db import models
from boutiques.models import Boutique


class Categorie(models.Model):
    boutique = models.ForeignKey(Boutique, on_delete=models.CASCADE, related_name='categories')
    nom = models.CharField(max_length=100)
    description = models.TextField(blank=True, null=True)

    def __str__(self):
        return self.nom

    class Meta:
        verbose_name = "Catégorie"
        verbose_name_plural = "Catégories"
        unique_together = ('boutique', 'nom')


class Marque(models.Model):
    boutique = models.ForeignKey(Boutique, on_delete=models.CASCADE, related_name='marques')
    nom = models.CharField(max_length=100)

    def __str__(self):
        return self.nom

    class Meta:
        verbose_name = "Marque"
        verbose_name_plural = "Marques"
        unique_together = ('boutique', 'nom')


class Unite(models.Model):
    """ Ex: Pièce, Kg, Litre, Carton, Sac... """
    boutique = models.ForeignKey(Boutique, on_delete=models.CASCADE, related_name='unites')
    nom = models.CharField(max_length=50)
    abreviation = models.CharField(max_length=10)

    def __str__(self):
        return self.nom

    class Meta:
        verbose_name = "Unité"
        verbose_name_plural = "Unités"


class Produit(models.Model):
    boutique = models.ForeignKey(Boutique, on_delete=models.CASCADE, related_name='produits')
    nom = models.CharField(max_length=200)
    description = models.TextField(blank=True, null=True)
    image = models.ImageField(upload_to='produits/', blank=True, null=True)

    categorie = models.ForeignKey(Categorie, on_delete=models.SET_NULL, null=True, blank=True, related_name='produits')
    marque = models.ForeignKey(Marque, on_delete=models.SET_NULL, null=True, blank=True, related_name='produits')
    unite = models.ForeignKey(Unite, on_delete=models.SET_NULL, null=True, blank=True, related_name='produits')

    code_barre = models.CharField(max_length=50, unique=True, blank=True, null=True, verbose_name="Code-barres")
    reference = models.CharField(max_length=50, blank=True, null=True, verbose_name="Référence interne")

    prix_achat = models.DecimalField(max_digits=12, decimal_places=2, default=0, verbose_name="Prix d'achat")
    prix_vente = models.DecimalField(max_digits=12, decimal_places=2, default=0, verbose_name="Prix de vente")

    seuil_alerte = models.PositiveIntegerField(default=5, verbose_name="Seuil d'alerte stock")

    actif = models.BooleanField(default=True)
    date_creation = models.DateTimeField(auto_now_add=True)
    date_modification = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.nom

    class Meta:
        verbose_name = "Produit"
        verbose_name_plural = "Produits"
        ordering = ['-date_creation']