import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';


@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss'
})
export class SidebarComponent {

  menuOuvert = false;
  reduite = localStorage.getItem('sidebar_reduite') === 'true';


  private tousLesLiens = [
    {
      chemin: '/dashboard',
      icone: 'accueil',
      label: 'Accueil',
      reserve: false
    },

    {
      chemin: '/caisse',
      icone: 'caisse',
      label: 'Caisse',
      reserve: false
    },

    {
      chemin: '/ventes',
      icone: 'ventes',
      label: 'Ventes',
      reserve: false
    },

    {
      chemin: '/produits',
      icone: 'produits',
      label: 'Produits',
      reserve: false
    },

    {
      chemin: '/stocks',
      icone: 'stocks',
      label: 'Stocks',
      reserve: false
    },

    {
      chemin: '/achats',
      icone: 'achats',
      label: 'Achats',
      reserve: false
    },

    {
      chemin: '/clients',
      icone: 'clients',
      label: 'Clients',
      reserve: false
    },

    {
      chemin: '/fournisseurs',
      icone: 'fournisseurs',
      label: 'Fournisseurs',
      reserve: true
    },

    {
      chemin: '/rapports',
      icone: 'rapports',
      label: 'Rapports',
      reserve: true
    },

    {
      chemin: '/equipe',
      icone: 'equipe',
      label: 'Équipe',
      reserve: true
    },

    {
      chemin: '/parametres',
      icone: 'parametres',
      label: 'Paramètres',
      reserve: true
    },
  ];


  constructor(public authService: AuthService) {}


  get liensMenu() {

    return this.tousLesLiens.filter(
      lien =>
        !lien.reserve ||
        this.authService.peutGerer()
    );

  }


  get nomBoutique(): string {

    return this.authService.obtenirNomBoutique() || 'Golleng';

  }


  basculerMenu(): void {

    this.menuOuvert = !this.menuOuvert;

  }


  fermerMenu(): void {

    this.menuOuvert = false;

  }


  basculerReduction(): void {

    this.reduite = !this.reduite;
    localStorage.setItem('sidebar_reduite', String(this.reduite));

  }

}