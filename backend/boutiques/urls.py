from rest_framework.routers import DefaultRouter
from django.urls import path, include
from .views import BoutiqueViewSet

router = DefaultRouter()
router.register('liste', BoutiqueViewSet, basename='boutique')

urlpatterns = [
    path('', include(router.urls)),
]