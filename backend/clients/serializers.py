from rest_framework import serializers
from .models import Client


class ClientSerializer(serializers.ModelSerializer):
    total_achats = serializers.SerializerMethodField()
    nombre_achats = serializers.SerializerMethodField()

    class Meta:
        model = Client
        fields = [
            'id',
            'boutique',
            'nom',
            'telephone',
            'email',
            'adresse',
            'total_achats',
            'nombre_achats',
            'date_creation',
        ]
        extra_kwargs = {
            'boutique': {
                'required': False
            }
        }

    def get_total_achats(self, obj):
        from django.db.models import Sum

        total = obj.ventes.aggregate(total=Sum('montant_total'))['total']
        return float(total) if total else 0

    def get_nombre_achats(self, obj):
        return obj.ventes.count()