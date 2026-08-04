from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import GollengTokenObtainPairView, InscriptionView, UtilisateurViewSet

router = DefaultRouter()
router.register('utilisateurs', UtilisateurViewSet, basename='utilisateur')

urlpatterns = [
    path('login/', GollengTokenObtainPairView.as_view(), name='login'),
    path('inscription/', InscriptionView.as_view(), name='inscription'),
    path('', include(router.urls)),
]