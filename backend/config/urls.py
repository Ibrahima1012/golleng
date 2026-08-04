from django.contrib import admin
from django.urls import path, include
from rest_framework_simplejwt.views import TokenRefreshView
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('admin/', admin.site.urls),

    # Authentification JWT
    path('api/auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/auth/', include('comptes.urls')),

    # API métier
    path('api/boutiques/', include('boutiques.urls')),
    path('api/produits/', include('produits.urls')),
    path('api/stocks/', include('stocks.urls')),
    path('api/clients/', include('clients.urls')),
    path('api/fournisseurs/', include('fournisseurs.urls')),
    path('api/ventes/', include('ventes.urls')),
    path('api/achats/', include('achats.urls')),
    path('api/activites/', include('activites.urls')),
]

# Permet de servir les images uploadées (produits, logos) en développement
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)