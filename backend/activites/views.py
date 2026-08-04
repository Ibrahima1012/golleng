from rest_framework import viewsets, permissions
from .models import JournalActivite
from .serializers import JournalActiviteSerializer
from comptes.permissions import EstProprietaireOuGerant


class JournalActiviteViewSet(viewsets.ReadOnlyModelViewSet):
    """ Lecture seule : le journal ne se modifie jamais manuellement. Réservé aux responsables. """
    queryset = JournalActivite.objects.select_related('utilisateur').all()
    serializer_class = JournalActiviteSerializer
    permission_classes = [permissions.IsAuthenticated, EstProprietaireOuGerant]

    def get_queryset(self):
        user = self.request.user
        if user.boutique:
            return self.queryset.filter(boutique=user.boutique)
        return self.queryset.none()