from rest_framework import serializers
from django.db import transaction
from .models import Vente, LigneVente, Paiement
from produits.models import Produit
from stocks.models import Stock, MouvementStock


class PaiementSerializer(serializers.ModelSerializer):
    class Meta:
        model = Paiement
        fields = ['id', 'montant', 'mode_paiement', 'date_paiement']


class LigneVenteSerializer(serializers.ModelSerializer):
    produit_nom = serializers.CharField(source='produit.nom', read_only=True)

    class Meta:
        model = LigneVente
        fields = [
            'id',
            'produit',
            'produit_nom',
            'quantite',
            'prix_unitaire',
            'sous_total',
        ]
        read_only_fields = ['sous_total']


class LigneVenteEcritureSerializer(serializers.Serializer):
    produit = serializers.IntegerField()
    quantite = serializers.DecimalField(max_digits=12, decimal_places=2)
    prix_unitaire = serializers.DecimalField(
        max_digits=12,
        decimal_places=2,
        required=False
    )


class VenteSerializer(serializers.ModelSerializer):
    lignes = LigneVenteSerializer(many=True, read_only=True)
    paiements = PaiementSerializer(many=True, read_only=True)
    client_nom = serializers.CharField(
        source='client.nom',
        read_only=True,
        default=None
    )

    class Meta:
        model = Vente
        fields = [
            'id',
            'boutique',
            'client',
            'client_nom',
            'utilisateur',
            'numero_facture',
            'montant_total',
            'montant_paye',
            'montant_restant',
            'statut_paiement',
            'statut',
            'motif_annulation',
            'date_annulation',
            'lignes',
            'paiements',
            'date_vente',
        ]
        read_only_fields = [
            'montant_total',
            'montant_paye',
            'montant_restant',
            'statut_paiement',
            'numero_facture',
        ]


class VenteCreationSerializer(serializers.Serializer):
    client = serializers.IntegerField(required=False, allow_null=True)
    lignes = LigneVenteEcritureSerializer(many=True)
    montant_paye = serializers.DecimalField(max_digits=14, decimal_places=2)
    mode_paiement = serializers.ChoiceField(
        choices=Paiement.ModePaiement.choices
    )

    @transaction.atomic
    def create(self, validated_data):
        request = self.context['request']
        boutique = request.user.boutique
        lignes_data = validated_data['lignes']

        dernier_id = Vente.objects.filter(boutique=boutique).count() + 1
        numero_facture = f"FAC-{boutique.id}-{dernier_id:06d}"

        vente = Vente.objects.create(
            boutique=boutique,
            client_id=validated_data.get('client'),
            utilisateur=request.user,
            numero_facture=numero_facture,
            montant_total=0,
        )

        montant_total = 0

        for ligne_data in lignes_data:
            try:
                produit = Produit.objects.select_for_update().get(
                    id=ligne_data['produit'],
                    boutique=boutique
                )
            except Produit.DoesNotExist:
                raise serializers.ValidationError(
                    {
                        'erreur': (
                            "Un des produits de votre panier n'existe plus "
                            "ou n'appartient pas à votre boutique. "
                            "Videz le panier et recommencez."
                        )
                    }
                )

            prix_unitaire = (
                ligne_data.get('prix_unitaire')
                or produit.prix_vente
            )
            quantite = ligne_data['quantite']

            stock, _ = Stock.objects.get_or_create(produit=produit)

            if quantite > stock.quantite:
                raise serializers.ValidationError(
                    {
                        'erreur': (
                            f"Stock insuffisant pour « {produit.nom} » : "
                            f"{stock.quantite} disponible(s), "
                            f"{quantite} demandé(s)."
                        )
                    }
                )

            sous_total = quantite * prix_unitaire
            montant_total += sous_total

            LigneVente.objects.create(
                vente=vente,
                produit=produit,
                quantite=quantite,
                prix_unitaire=prix_unitaire,
                sous_total=sous_total,
            )

            quantite_avant = stock.quantite
            stock.quantite -= quantite
            stock.save()

            MouvementStock.objects.create(
                produit=produit,
                type_mouvement='SORTIE_VENTE',
                quantite=quantite,
                quantite_avant=quantite_avant,
                quantite_apres=stock.quantite,
                motif=f"Vente {numero_facture}",
                utilisateur=request.user,
            )

        montant_paye = validated_data['montant_paye']

        Paiement.objects.create(
            vente=vente,
            montant=montant_paye,
            mode_paiement=validated_data['mode_paiement'],
        )

        montant_restant = montant_total - montant_paye

        if montant_restant <= 0:
            statut = Vente.StatutPaiement.PAYE
        elif montant_paye > 0:
            statut = Vente.StatutPaiement.PARTIEL
        else:
            statut = Vente.StatutPaiement.IMPAYE

        vente.montant_total = montant_total
        vente.montant_paye = montant_paye
        vente.montant_restant = max(montant_restant, 0)
        vente.statut_paiement = statut
        vente.save()

        return vente