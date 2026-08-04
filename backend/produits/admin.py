from django.contrib import admin
from .models import Categorie, Marque, Unite, Produit

@admin.register(Categorie)
class CategorieAdmin(admin.ModelAdmin):
    list_display = ('nom', 'boutique')
    list_filter = ('boutique',)

@admin.register(Marque)
class MarqueAdmin(admin.ModelAdmin):
    list_display = ('nom', 'boutique')

@admin.register(Unite)
class UniteAdmin(admin.ModelAdmin):
    list_display = ('nom', 'abreviation', 'boutique')

@admin.register(Produit)
class ProduitAdmin(admin.ModelAdmin):
    list_display = ('nom', 'categorie', 'marque', 'prix_achat', 'prix_vente', 'code_barre', 'actif')
    list_filter = ('boutique', 'categorie', 'marque', 'actif')
    search_fields = ('nom', 'code_barre', 'reference')