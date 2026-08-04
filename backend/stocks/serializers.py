from rest_framework import serializers
from .models import Stock, MouvementStock


class StockSerializer(serializers.ModelSerializer):
    produit_nom = serializers.CharField(source='produit.nom', read_only=True)
    en_alerte = serializers.BooleanField(read_only=True)

    class Meta:
        model = Stock
        fields = ['id', 'produit', 'produit_nom', 'quantite', 'en_alerte', 'date_modification']


class AjustementStockSerializer(serializers.Serializer):
    """ Pour ajuster manuellement un stock (+ ou -), avec motif obligatoire. """
    produit_id = serializers.IntegerField()
    quantite = serializers.DecimalField(max_digits=12, decimal_places=2)
    type_ajustement = serializers.ChoiceField(choices=['AJUSTEMENT_POSITIF', 'AJUSTEMENT_NEGATIF'])
    motif = serializers.CharField(max_length=255)


class MouvementStockSerializer(serializers.ModelSerializer):
    produit_nom = serializers.CharField(source='produit.nom', read_only=True)
    utilisateur_nom = serializers.CharField(source='utilisateur.username', read_only=True)

    class Meta:
        model = MouvementStock
        fields = [
            'id', 'produit', 'produit_nom', 'type_mouvement', 'quantite',
            'quantite_avant', 'quantite_apres', 'motif',
            'utilisateur', 'utilisateur_nom', 'date_mouvement',
        ]
        read_only_fields = fields