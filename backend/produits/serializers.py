from rest_framework import serializers
from .models import Categorie, Marque, Unite, Produit


class CategorieSerializer(serializers.ModelSerializer):
    class Meta:
        model = Categorie
        fields = [
            'id',
            'nom',
            'description',
            'boutique',
        ]
        extra_kwargs = {
            'boutique': {
                'required': False
            }
        }


class MarqueSerializer(serializers.ModelSerializer):
    class Meta:
        model = Marque
        fields = [
            'id',
            'nom',
            'boutique',
        ]
        extra_kwargs = {
            'boutique': {
                'required': False
            }
        }


class UniteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Unite
        fields = [
            'id',
            'nom',
            'abreviation',
            'boutique',
        ]
        extra_kwargs = {
            'boutique': {
                'required': False
            }
        }


class ProduitSerializer(serializers.ModelSerializer):
    categorie_nom = serializers.CharField(source='categorie.nom', read_only=True)
    marque_nom = serializers.CharField(source='marque.nom', read_only=True)
    unite_nom = serializers.CharField(source='unite.nom', read_only=True)
    quantite_stock = serializers.SerializerMethodField()

    class Meta:
        model = Produit
        fields = [
            'id',
            'boutique',
            'nom',
            'description',
            'image',
            'categorie',
            'categorie_nom',
            'marque',
            'marque_nom',
            'unite',
            'unite_nom',
            'code_barre',
            'reference',
            'prix_achat',
            'prix_vente',
            'seuil_alerte',
            'actif',
            'quantite_stock',
            'date_creation',
        ]
        extra_kwargs = {
            'boutique': {
                'required': False
            }
        }

    def get_quantite_stock(self, obj):
        stock = getattr(obj, 'stock', None)
        return float(stock.quantite) if stock else 0