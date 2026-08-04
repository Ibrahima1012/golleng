from rest_framework.routers import DefaultRouter
from django.urls import path, include
from .views import ClientViewSet

router = DefaultRouter()
router.register('liste', ClientViewSet, basename='client')

urlpatterns = [
    path('', include(router.urls)),
]