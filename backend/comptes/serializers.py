from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django.db import transaction

from .models import Utilisateur
from boutiques.models import Boutique


class GollengTokenObtainPairSerializer(TokenObtainPairSerializer):
    """
    Connexion personnalisée : ajoute le rôle et la boutique dans le token,
    avec message clair si le compte n'est pas encore validé.
    """

    def validate(self, attrs):
        username = attrs.get('username')

        try:
            utilisateur = Utilisateur.objects.get(username=username)

            if not utilisateur.is_active:
                from rest_framework.exceptions import AuthenticationFailed

                raise AuthenticationFailed(
                    "Votre compte est en attente de validation par un administrateur. "
                    "Vous pourrez vous connecter dès que votre boutique sera activée.",
                    code='compte_inactif'
                )

        except Utilisateur.DoesNotExist:
            pass

        data = super().validate(attrs)

        data['role'] = self.user.role
        data['username'] = self.user.username
        data['boutique_id'] = (
            self.user.boutique.id
            if self.user.boutique
            else None
        )
        data['boutique_nom'] = (
            self.user.boutique.nom
            if self.user.boutique
            else None
        )

        from activites.utils import enregistrer_activite

        enregistrer_activite(
            self.user.boutique,
            self.user,
            'CONNEXION',
            f"{self.user.username} s'est connecté"
        )

        return data


class UtilisateurSerializer(serializers.ModelSerializer):

    class Meta:
        model = Utilisateur
        fields = [
            'id',
            'username',
            'email',
            'role',
            'telephone',
            'boutique',
            'actif'
        ]
        read_only_fields = ['id']


class UtilisateurCreationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = Utilisateur
        fields = ['id', 'username', 'email', 'password', 'role', 'telephone', 'boutique']
        extra_kwargs = {'boutique': {'required': False}}

    def create(self, validated_data):
        password = validated_data.pop('password')
        utilisateur = Utilisateur(**validated_data)
        utilisateur.set_password(password)
        utilisateur.save()
        return utilisateur

class InscriptionSerializer(serializers.Serializer):
    """
    Auto-inscription : crée une nouvelle boutique + son propriétaire,
    en attente de validation.
    """

    nom_boutique = serializers.CharField(max_length=150)

    type_commerce = serializers.ChoiceField(
        choices=Boutique.TypeCommerce.choices,
        default=Boutique.TypeCommerce.BOUTIQUE_GENERALE
    )

    username = serializers.CharField(max_length=150)

    email = serializers.EmailField(
        required=False,
        allow_blank=True
    )

    telephone = serializers.CharField(
        max_length=20,
        required=False,
        allow_blank=True
    )

    password = serializers.CharField(
        write_only=True,
        min_length=6
    )

    def validate_username(self, value):
        if Utilisateur.objects.filter(username=value).exists():
            raise serializers.ValidationError(
                "Ce nom d'utilisateur est déjà pris."
            )

        return value

    @transaction.atomic
    def create(self, validated_data):
        boutique = Boutique.objects.create(
            nom=validated_data['nom_boutique'],
            type_commerce=validated_data.get(
                'type_commerce',
                Boutique.TypeCommerce.BOUTIQUE_GENERALE
            ),
        )

        utilisateur = Utilisateur(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            telephone=validated_data.get('telephone', ''),
            role=Utilisateur.Role.PROPRIETAIRE,
            boutique=boutique,
            is_active=False,  # en attente de validation
        )

        utilisateur.set_password(validated_data['password'])
        utilisateur.save()

        return utilisateur