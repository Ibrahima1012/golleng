from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import Utilisateur


@admin.register(Utilisateur)
class UtilisateurAdmin(UserAdmin):
    list_display = ('username', 'email', 'role', 'boutique', 'is_active', 'date_creation')
    list_filter = ('role', 'is_active', 'boutique')
    fieldsets = UserAdmin.fieldsets + (
        ('Informations Golleng', {'fields': ('role', 'telephone', 'boutique', 'actif')}),
    )