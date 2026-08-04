from rest_framework import serializers
from .models import JournalActivite


class JournalActiviteSerializer(serializers.ModelSerializer):
    utilisateur_nom = serializers.CharField(source='utilisateur.username', read_only=True, default='Système')

    class Meta:
        model = JournalActivite
        fields = ['id', 'type_action', 'description', 'utilisateur', 'utilisateur_nom', 'date_action']
        read_only_fields = fields