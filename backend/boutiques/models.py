from django.db import models


class Boutique(models.Model):
    """
    Représente une boutique/commerce sur la plateforme (multi-boutiques).
    Contient les infos de personnalisation (paramètres).
    """

    class TypeCommerce(models.TextChoices):
        BOUTIQUE_GENERALE = 'BOUTIQUE_GENERALE', 'Boutique générale'
        SUPERMARCHE = 'SUPERMARCHE', 'Supermarché'
        PHARMACIE = 'PHARMACIE', 'Pharmacie'
        QUINCAILLERIE = 'QUINCAILLERIE', 'Quincaillerie'
        LIBRAIRIE = 'LIBRAIRIE', 'Librairie'
        VETEMENTS = 'VETEMENTS', 'Magasin de vêtements'
        ELECTRONIQUE = 'ELECTRONIQUE', "Boutique d'électronique"
        AUTRE = 'AUTRE', 'Autre'

    nom = models.CharField(
        max_length=150,
        verbose_name="Nom de la boutique"
    )

    type_commerce = models.CharField(
        max_length=30,
        choices=TypeCommerce.choices,
        default=TypeCommerce.BOUTIQUE_GENERALE
    )

    logo = models.ImageField(
        upload_to='logos/',
        blank=True,
        null=True
    )

    adresse = models.CharField(
        max_length=255,
        blank=True,
        null=True
    )

    ville = models.CharField(
        max_length=100,
        blank=True,
        null=True
    )

    telephone = models.CharField(
        max_length=20,
        blank=True,
        null=True
    )

    email = models.EmailField(
        blank=True,
        null=True
    )

    slogan = models.CharField(
        max_length=150,
        blank=True,
        null=True,
        verbose_name="Slogan / message d'accueil",
        help_text="Affiché en haut du reçu, sous le nom de la boutique"
    )

    message_remerciement = models.CharField(
        max_length=150,
        blank=True,
        default="Merci de votre confiance",
        verbose_name="Message de remerciement",
        help_text="Affiché en bas du reçu"
    )

    numero_fiscal = models.CharField(
        max_length=50,
        blank=True,
        null=True,
        verbose_name="Numéro fiscal / NINEA / RCCM"
    )

    site_web = models.CharField(
        max_length=100,
        blank=True,
        null=True
    )

    mentions_legales = models.TextField(
        blank=True,
        null=True,
        verbose_name="Mentions légales / notes libres"
    )

    # Cases à cocher : quoi afficher sur les reçus/factures
    afficher_logo = models.BooleanField(default=True)
    afficher_telephone = models.BooleanField(default=True)
    afficher_adresse = models.BooleanField(default=True)
    afficher_email = models.BooleanField(default=False)
    afficher_slogan = models.BooleanField(default=True)
    afficher_numero_fiscal = models.BooleanField(default=False)
    afficher_site_web = models.BooleanField(default=False)
    afficher_message_remerciement = models.BooleanField(default=True)
    afficher_mentions_legales = models.BooleanField(default=False)

    # Apparence et accessibilité — partagées par toute l'équipe de la boutique
    apparence_type = models.CharField(
        max_length=10,
        default='defaut'
    )

    apparence_couleur = models.CharField(
        max_length=10,
        default='#F7F5F0'
    )

    apparence_flou = models.PositiveIntegerField(
        default=14
    )

    apparence_assombrissement = models.PositiveIntegerField(
        default=10
    )

    fond_image = models.ImageField(
        upload_to='fonds/',
        blank=True,
        null=True
    )

    texte_agrandi = models.BooleanField(
        default=False
    )

    vocal_actif = models.BooleanField(
        default=True
    )

    devise_principale = models.CharField(
        max_length=10,
        default='FCFA',
        verbose_name="Devise principale"
    )

    seuil_alerte_stock_defaut = models.PositiveIntegerField(
        default=5,
        verbose_name="Seuil d'alerte de stock par défaut"
    )

    date_creation = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return self.nom

    class Meta:
        verbose_name = "Boutique"
        verbose_name_plural = "Boutiques"