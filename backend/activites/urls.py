from rest_framework.routers import DefaultRouter
from django.urls import path, include
from .views import JournalActiviteViewSet

router = DefaultRouter()
router.register('liste', JournalActiviteViewSet, basename='activite')

urlpatterns = [
    path('', include(router.urls)),
]