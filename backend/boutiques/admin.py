from django.contrib import admin
from .models import Boutique

@admin.register(Boutique)
class BoutiqueAdmin(admin.ModelAdmin):
    list_display = ('nom', 'type_commerce', 'ville', 'telephone', 'devise_principale')
    list_filter = ('type_commerce',)
    search_fields = ('nom', 'ville')