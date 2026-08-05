import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { ActivitesService } from '../../core/services/activites.service';
import { VocalService } from '../../core/services/vocal.service';
import { Observable, map } from 'rxjs';

@Component({
  selector: 'app-equipe',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './equipe.component.html',
  styleUrl: './equipe.component.scss'
})
export class EquipeComponent implements OnInit {
  onglet: 'utilisateurs' | 'activite' = 'utilisateurs';
  utilisateurs: any[] = [];
  activites: any[] = [];
  chargement = true;
  chargementActivite = true;

  afficherFormulaire = false;
  nouvelUtilisateur = { username: '', email: '', telephone: '', password: '', role: 'CAISSIER' };
  messageErreur = '';

  roles = [
    { valeur: 'CAISSIER', label: 'Caissier' },
    { valeur: 'GERANT', label: 'Gérant' },
    { valeur: 'PROPRIETAIRE', label: 'Propriétaire' },
  ];

  private apiUrl = 'http://127.0.0.1:8000/api/auth/utilisateurs';

  constructor(
    private http: HttpClient,
    private activitesService: ActivitesService,
    private vocalService: VocalService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.vocalService.lire('Gestion de votre équipe.');
    this.chargerUtilisateurs();
  }

  private extraireListe(reponse: any): any[] {
    return Array.isArray(reponse) ? reponse : (reponse?.results || []);
  }

  chargerUtilisateurs(): void {
    this.chargement = true;
    this.http.get<any>(`${this.apiUrl}/`).pipe(map(r => this.extraireListe(r))).subscribe({
      next: (data) => { this.utilisateurs = data; this.chargement = false; this.cdr.detectChanges(); },
      error: (err) => { console.error('ERREUR UTILISATEURS :', err.status, err.error); this.chargement = false; this.cdr.detectChanges(); }
    });
  }

  changerOnglet(o: 'utilisateurs' | 'activite'): void {
    this.onglet = o;
    if (o === 'activite' && this.activites.length === 0) {
      this.chargerActivites();
    }
  }

  chargerActivites(): void {
    this.chargementActivite = true;
    this.activitesService.obtenirActivites().subscribe({
      next: (data) => { this.activites = data; this.chargementActivite = false; this.cdr.detectChanges(); },
      error: (err) => { console.error('ERREUR ACTIVITES :', err.status, err.error); this.chargementActivite = false; this.cdr.detectChanges(); }
    });
  }

  ouvrirFormulaire(): void {
    this.afficherFormulaire = true;
    this.nouvelUtilisateur = { username: '', email: '', telephone: '', password: '', role: 'CAISSIER' };
    this.messageErreur = '';
  }

  fermerFormulaire(): void { this.afficherFormulaire = false; }

  creerUtilisateur(): void {
    if (!this.nouvelUtilisateur.username.trim() || this.nouvelUtilisateur.password.length < 6) {
      this.messageErreur = "Nom d'utilisateur requis, mot de passe d'au moins 6 caractères.";
      return;
    }
    this.http.post(`${this.apiUrl}/`, this.nouvelUtilisateur).subscribe({
      next: () => {
        this.vocalService.lire('Utilisateur créé.');
        this.fermerFormulaire();
        this.chargerUtilisateurs();
      },
      error: (err) => {
        console.error('ERREUR CREATION UTILISATEUR :', err.status, err.error);
        const erreurs = err.error;
        const premiereCle = erreurs ? Object.keys(erreurs)[0] : null;
        this.messageErreur = premiereCle ? erreurs[premiereCle][0] : "Erreur lors de la création.";
      }
    });
  }

  changerRole(utilisateur: any, nouveauRole: string): void {
    this.http.patch(`${this.apiUrl}/${utilisateur.id}/`, { role: nouveauRole }).subscribe({
      next: () => { this.vocalService.lire('Rôle mis à jour.'); this.chargerUtilisateurs(); },
      error: (err) => console.error('ERREUR CHANGEMENT ROLE :', err.status, err.error)
    });
  }

  basculerActif(utilisateur: any): void {
    this.http.patch(`${this.apiUrl}/${utilisateur.id}/`, { actif: !utilisateur.actif }).subscribe({
      next: () => {
        this.vocalService.lire(utilisateur.actif ? 'Utilisateur désactivé.' : 'Utilisateur activé.');
        this.chargerUtilisateurs();
      },
      error: (err) => console.error('ERREUR ACTIVATION :', err.status, err.error)
    });
  }

  traductionAction(type: string): string {
    const t: any = {
      CONNEXION: 'Connexion', VENTE: 'Vente créée', ANNULATION_VENTE: 'Vente annulée',
      ACHAT: 'Achat créé', PRODUIT_CREE: 'Produit créé', PRODUIT_MODIFIE: 'Produit modifié',
      PRODUIT_SUPPRIME: 'Produit supprimé', AJUSTEMENT_STOCK: 'Ajustement de stock',
      UTILISATEUR_CREE: 'Utilisateur créé', UTILISATEUR_MODIFIE: 'Utilisateur modifié',
    };
    return t[type] || type;
  }
}