from django.contrib import admin
from .models import Vente, LigneVente, Paiement

class LigneVenteInline(admin.TabularInline):
    model = LigneVente
    extra = 0
    readonly_fields = ('sous_total',)

class PaiementInline(admin.TabularInline):
    model = Paiement
    extra = 0

@admin.register(Vente)
class VenteAdmin(admin.ModelAdmin):
    list_display = ('numero_facture', 'client', 'montant_total', 'statut_paiement', 'date_vente')
    list_filter = ('statut_paiement', 'boutique', 'date_vente')
    search_fields = ('numero_facture',)
    inlines = [LigneVenteInline, PaiementInline]