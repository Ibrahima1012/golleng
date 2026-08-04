from rest_framework.routers import DefaultRouter
from django.urls import path, include
from .views import StockViewSet, MouvementStockViewSet

router = DefaultRouter()
router.register('liste', StockViewSet, basename='stock')
router.register('mouvements', MouvementStockViewSet, basename='mouvement-stock')

urlpatterns = [
    path('', include(router.urls)),
]