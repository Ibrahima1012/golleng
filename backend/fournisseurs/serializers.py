from rest_framework import serializers
from .models import Fournisseur


class FournisseurSerializer(serializers.ModelSerializer):
    class Meta:
        model = Fournisseur
        fields = [
            'id',
            'boutique',
            'nom',
            'telephone',
            'email',
            'adresse',
            'date_creation',
        ]
        extra_kwargs = {
            'boutique': {
                'required': False
            }
        }