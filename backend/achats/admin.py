from django.contrib import admin
from .models import Achat, LigneAchat

class LigneAchatInline(admin.TabularInline):
    model = LigneAchat
    extra = 0
    readonly_fields = ('sous_total',)

@admin.register(Achat)
class AchatAdmin(admin.ModelAdmin):
    list_display = ('numero_achat', 'fournisseur', 'montant_total', 'statut_paiement', 'date_achat')
    list_filter = ('statut_paiement', 'boutique', 'date_achat')
    inlines = [LigneAchatInline]