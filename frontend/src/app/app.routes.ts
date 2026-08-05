import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGerantGuard } from './core/guards/role.guard';

import { LoginComponent } from './pages/login/login.component';
import { InscriptionComponent } from './pages/inscription/inscription.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { ProduitsListeComponent } from './pages/produits/produits-liste/produits-liste.component';
import { ProduitFormComponent } from './pages/produits/produit-form/produit-form.component';
import { CaisseComponent } from './pages/caisse/caisse.component';
import { StocksComponent } from './pages/stocks/stocks.component';
import { ClientsComponent } from './pages/clients/clients.component';
import { FournisseursComponent } from './pages/fournisseurs/fournisseurs.component';
import { AchatsComponent } from './pages/achats/achats.component';
import { ParametresComponent } from './pages/parametres/parametres.component';
import { RapportsComponent } from './pages/rapports/rapports.component';
import { VentesComponent } from './pages/ventes/ventes.component';
import { EquipeComponent } from './pages/equipe/equipe.component';


export const routes: Routes = [

  { 
    path: 'login', 
    component: LoginComponent 
  },

  { 
    path: 'inscription', 
    component: InscriptionComponent 
  },


  { 
    path: 'dashboard', 
    component: DashboardComponent, 
    canActivate: [authGuard] 
  },


  { 
    path: 'produits', 
    component: ProduitsListeComponent, 
    canActivate: [authGuard] 
  },

  { 
    path: 'produits/nouveau', 
    component: ProduitFormComponent, 
    canActivate: [authGuard] 
  },

  { 
    path: 'produits/:id/modifier', 
    component: ProduitFormComponent, 
    canActivate: [authGuard] 
  },


  { 
    path: 'caisse', 
    component: CaisseComponent, 
    canActivate: [authGuard] 
  },


  { 
    path: 'stocks', 
    component: StocksComponent, 
    canActivate: [authGuard] 
  },


  { 
    path: 'clients', 
    component: ClientsComponent, 
    canActivate: [authGuard] 
  },


  { 
    path: 'fournisseurs', 
    component: FournisseursComponent, 
    canActivate: [
      authGuard,
      roleGerantGuard
    ] 
  },


  { 
    path: 'achats', 
    component: AchatsComponent, 
    canActivate: [authGuard] 
  },


  { 
    path: 'ventes', 
    component: VentesComponent, 
    canActivate: [authGuard] 
  },


  { 
    path: 'parametres', 
    component: ParametresComponent, 
    canActivate: [
      authGuard,
      roleGerantGuard
    ] 
  },


  { 
    path: 'rapports', 
    component: RapportsComponent, 
    canActivate: [authGuard] 
  },


  { 
    path: 'equipe', 
    component: EquipeComponent, 
    canActivate: [
      authGuard,
      roleGerantGuard
    ] 
  },


  { 
    path: '', 
    redirectTo: '/dashboard', 
    pathMatch: 'full' 
  },


  { 
    path: '**', 
    redirectTo: '/dashboard' 
  },

];