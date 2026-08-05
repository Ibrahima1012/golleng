import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { VocalService } from '../../core/services/vocal.service';

@Component({
  selector: 'app-inscription',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './inscription.component.html',
  styleUrl: './inscription.component.scss'
})
export class InscriptionComponent implements OnInit {
  nomBoutique = '';
  typeCommerce = 'BOUTIQUE_GENERALE';
  username = '';
  email = '';
  telephone = '';
  password = '';
  confirmationPassword = '';

  chargement = false;
  messageErreur = '';
  inscriptionReussie = false;

  typesCommerce = [
    { valeur: 'BOUTIQUE_GENERALE', label: 'Boutique générale' },
    { valeur: 'SUPERMARCHE', label: 'Supermarché' },
    { valeur: 'PHARMACIE', label: 'Pharmacie' },
    { valeur: 'QUINCAILLERIE', label: 'Quincaillerie' },
    { valeur: 'LIBRAIRIE', label: 'Librairie' },
    { valeur: 'VETEMENTS', label: 'Magasin de vêtements' },
    { valeur: 'ELECTRONIQUE', label: "Boutique d'électronique" },
    { valeur: 'AUTRE', label: 'Autre' },
  ];

  constructor(
    private authService: AuthService,
    private vocalService: VocalService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.vocalService.lire('Créez votre compte pour inscrire votre boutique sur Golleng.');
  }

  sInscrire(): void {
    if (!this.nomBoutique.trim() || !this.username.trim() || !this.password) {
      this.messageErreur = 'Veuillez remplir les champs obligatoires.';
      this.vocalService.lire(this.messageErreur);
      return;
    }
    if (this.password.length < 6) {
      this.messageErreur = 'Le mot de passe doit contenir au moins 6 caractères.';
      return;
    }
    if (this.password !== this.confirmationPassword) {
      this.messageErreur = 'Les mots de passe ne correspondent pas.';
      this.vocalService.lire(this.messageErreur);
      return;
    }

    this.chargement = true;
    this.messageErreur = '';

    this.authService.inscription({
      nom_boutique: this.nomBoutique,
      type_commerce: this.typeCommerce,
      username: this.username,
      email: this.email,
      telephone: this.telephone,
      password: this.password,
    }).subscribe({
      next: () => {
        this.chargement = false;
        this.inscriptionReussie = true;
        this.vocalService.lire('Votre demande a été envoyée. Un administrateur doit valider votre compte.');
      },
      error: (err) => {
        this.chargement = false;
        const erreurs = err.error;
        if (erreurs?.username) {
          this.messageErreur = erreurs.username[0];
        } else if (typeof erreurs === 'object' && erreurs !== null) {
          const premiereCle = Object.keys(erreurs)[0];
          this.messageErreur = erreurs[premiereCle]?.[0] || 'Erreur lors de l\'inscription.';
        } else {
          this.messageErreur = 'Erreur lors de l\'inscription.';
        }
        this.vocalService.lire(this.messageErreur);
      }
    });
  }

  allerConnexion(): void {
    this.router.navigate(['/login']);
  }
}