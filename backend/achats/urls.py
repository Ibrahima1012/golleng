from rest_framework.routers import DefaultRouter
from django.urls import path, include
from .views import AchatViewSet

router = DefaultRouter()
router.register('liste', AchatViewSet, basename='achat')

urlpatterns = [
    path('', include(router.urls)),
]