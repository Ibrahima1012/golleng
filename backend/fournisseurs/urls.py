from rest_framework.routers import DefaultRouter
from django.urls import path, include
from .views import FournisseurViewSet

router = DefaultRouter()
router.register('liste', FournisseurViewSet, basename='fournisseur')

urlpatterns = [
    path('', include(router.urls)),
]