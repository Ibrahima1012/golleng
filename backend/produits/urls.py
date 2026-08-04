from rest_framework.routers import DefaultRouter
from django.urls import path, include
from .views import CategorieViewSet, MarqueViewSet, UniteViewSet, ProduitViewSet

router = DefaultRouter()
router.register('categories', CategorieViewSet, basename='categorie')
router.register('marques', MarqueViewSet, basename='marque')
router.register('unites', UniteViewSet, basename='unite')
router.register('liste', ProduitViewSet, basename='produit')

urlpatterns = [
    path('', include(router.urls)),
]