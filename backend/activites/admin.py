from django.contrib import admin
from .models import JournalActivite


@admin.register(JournalActivite)
class JournalActiviteAdmin(admin.ModelAdmin):
    list_display = ('type_action', 'description', 'utilisateur', 'boutique', 'date_action')
    list_filter = ('type_action', 'boutique')
    readonly_fields = [f.name for f in JournalActivite._meta.fields]