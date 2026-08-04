from django.contrib import admin
from .models import Stock, MouvementStock

@admin.register(Stock)
class StockAdmin(admin.ModelAdmin):
    list_display = ('produit', 'quantite', 'en_alerte', 'date_modification')
    list_filter = ('produit__boutique',)
    search_fields = ('produit__nom',)

@admin.register(MouvementStock)
class MouvementStockAdmin(admin.ModelAdmin):
    list_display = ('produit', 'type_mouvement', 'quantite', 'quantite_avant', 'quantite_apres', 'utilisateur', 'date_mouvement')
    list_filter = ('type_mouvement', 'date_mouvement')
    readonly_fields = [f.name for f in MouvementStock._meta.fields]