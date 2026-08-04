from rest_framework import serializers
from .models import Boutique


class BoutiqueSerializer(serializers.ModelSerializer):
    class Meta:
        model = Boutique
        fields = [
            'id', 'nom', 'type_commerce', 'logo', 'adresse', 'ville',
            'telephone', 'email', 'slogan', 'message_remerciement',
            'numero_fiscal', 'site_web', 'mentions_legales',
            'afficher_logo', 'afficher_telephone', 'afficher_adresse',
            'afficher_email', 'afficher_slogan', 'afficher_numero_fiscal',
            'afficher_site_web', 'afficher_message_remerciement', 'afficher_mentions_legales',
            'apparence_type', 'apparence_couleur', 'apparence_flou', 'apparence_assombrissement',
            'fond_image', 'texte_agrandi', 'vocal_actif',
            'devise_principale', 'seuil_alerte_stock_defaut', 'date_creation',
        ]