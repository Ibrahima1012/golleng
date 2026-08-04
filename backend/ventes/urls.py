from rest_framework.routers import DefaultRouter
from django.urls import path, include
from .views import VenteViewSet, StatistiquesDashboardView, RapportVentesView

router = DefaultRouter()
router.register('liste', VenteViewSet, basename='vente')

urlpatterns = [
    path('statistiques/', StatistiquesDashboardView.as_view(), name='statistiques-dashboard'),
    path('rapport/', RapportVentesView.as_view(), name='rapport-ventes'),
    path('', include(router.urls)),
]