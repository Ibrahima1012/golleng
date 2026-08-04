from rest_framework import serializers
from django.db import transaction
from .models import Achat, LigneAchat
from produits.models import Produit
from stocks.models import Stock, MouvementStock


class LigneAchatSerializer(serializers.ModelSerializer):
    produit_nom = serializers.CharField(source='produit.nom', read_only=True)

    class Meta:
        model = LigneAchat
        fields = ['id', 'produit', 'produit_nom', 'quantite', 'prix_unitaire', 'sous_total']
        read_only_fields = ['sous_total']


class LigneAchatEcritureSerializer(serializers.Serializer):
    produit = serializers.IntegerField()
    quantite = serializers.DecimalField(max_digits=12, decimal_places=2)
    prix_unitaire = serializers.DecimalField(max_digits=12, decimal_places=2)


class AchatSerializer(serializers.ModelSerializer):
    lignes = LigneAchatSerializer(many=True, read_only=True)
    fournisseur_nom = serializers.CharField(source='fournisseur.nom', read_only=True, default=None)

    class Meta:
        model = Achat
        fields = [
            'id', 'boutique', 'fournisseur', 'fournisseur_nom', 'utilisateur', 'numero_achat',
            'montant_total', 'montant_paye', 'montant_restant', 'statut_paiement',
            'lignes', 'date_achat',
        ]
        read_only_fields = ['montant_total', 'montant_restant', 'statut_paiement', 'numero_achat']


class AchatCreationSerializer(serializers.Serializer):
    """ Crée un achat complet : lignes produits + paiement, avec entrée stock automatique. """
    fournisseur = serializers.IntegerField(required=False, allow_null=True)
    lignes = LigneAchatEcritureSerializer(many=True)
    montant_paye = serializers.DecimalField(max_digits=14, decimal_places=2)

    @transaction.atomic
    def create(self, validated_data):
        request = self.context['request']
        boutique = request.user.boutique
        lignes_data = validated_data['lignes']

        dernier_id = Achat.objects.filter(boutique=boutique).count() + 1
        numero_achat = f"ACH-{boutique.id}-{dernier_id:06d}"

        achat = Achat.objects.create(
            boutique=boutique,
            fournisseur_id=validated_data.get('fournisseur'),
            utilisateur=request.user,
            numero_achat=numero_achat,
            montant_total=0,
        )

        montant_total = 0

        for ligne_data in lignes_data:
            produit = Produit.objects.select_for_update().get(id=ligne_data['produit'], boutique=boutique)
            quantite = ligne_data['quantite']
            prix_unitaire = ligne_data['prix_unitaire']
            sous_total = quantite * prix_unitaire
            montant_total += sous_total

            LigneAchat.objects.create(
                achat=achat, produit=produit, quantite=quantite,
                prix_unitaire=prix_unitaire, sous_total=sous_total,
            )

            # Entrée en stock (augmente la quantité)
            stock, _ = Stock.objects.get_or_create(produit=produit)
            quantite_avant = stock.quantite
            stock.quantite += quantite
            stock.save()

            MouvementStock.objects.create(
                produit=produit, type_mouvement='ENTREE_ACHAT', quantite=quantite,
                quantite_avant=quantite_avant, quantite_apres=stock.quantite,
                motif=f"Achat {numero_achat}", utilisateur=request.user,
            )

            # Mise à jour du prix d'achat du produit (le dernier prix payé)
            produit.prix_achat = prix_unitaire
            produit.save(update_fields=['prix_achat'])

        montant_paye = validated_data['montant_paye']
        montant_restant = montant_total - montant_paye

        if montant_restant <= 0:
            statut = Achat.StatutPaiement.PAYE
        elif montant_paye > 0:
            statut = Achat.StatutPaiement.PARTIEL
        else:
            statut = Achat.StatutPaiement.IMPAYE

        achat.montant_total = montant_total
        achat.montant_paye = montant_paye
        achat.montant_restant = max(montant_restant, 0)
        achat.statut_paiement = statut
        achat.save()

        return achat