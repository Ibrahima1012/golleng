from rest_framework import permissions


class EstProprietaireOuGerant(permissions.BasePermission):
    """
    Autorise en LECTURE tout utilisateur connecté.
    Autorise en ÉCRITURE uniquement PROPRIETAIRE et GERANT.
    """
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user.is_authenticated and request.user.role in ['PROPRIETAIRE', 'GERANT']


class EstProprietaire(permissions.BasePermission):
    """
    Seul le PROPRIETAIRE peut gérer l'équipe : créer des comptes,
    changer les rôles, activer/désactiver des utilisateurs.
    """
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'PROPRIETAIRE'