from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework import viewsets, permissions, generics, status
from rest_framework.response import Response
from .serializers import (
    GollengTokenObtainPairSerializer, UtilisateurSerializer,
    UtilisateurCreationSerializer, InscriptionSerializer
)
from .models import Utilisateur
from .permissions import EstProprietaire


class GollengTokenObtainPairView(TokenObtainPairView):
    serializer_class = GollengTokenObtainPairSerializer


class InscriptionView(generics.CreateAPIView):
    serializer_class = InscriptionSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(
            {'message': "Votre demande d'inscription a été envoyée. Un administrateur doit valider votre compte avant que vous puissiez vous connecter."},
            status=status.HTTP_201_CREATED
        )


class UtilisateurViewSet(viewsets.ModelViewSet):
    """
    Gestion de l'équipe — réservée STRICTEMENT au PROPRIETAIRE
    (ni le Gérant, ni le Caissier ne peuvent créer/modifier des comptes ou changer les rôles).
    """
    queryset = Utilisateur.objects.all()
    permission_classes = [permissions.IsAuthenticated, EstProprietaire]

    def get_serializer_class(self):
        if self.action == 'create':
            return UtilisateurCreationSerializer
        return UtilisateurSerializer

    def get_queryset(self):
        user = self.request.user
        if user.boutique:
            return Utilisateur.objects.filter(boutique=user.boutique)
        return Utilisateur.objects.none()

    def perform_create(self, serializer):
        """ Le nouvel utilisateur est automatiquement rattaché à LA MÊME boutique que le propriétaire. """
        serializer.save(boutique=self.request.user.boutique)