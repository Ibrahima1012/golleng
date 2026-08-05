import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Router } from '@angular/router';
import { PanierService } from './panier.service';
import { ThemeService } from './theme.service';
import { VocalService } from './vocal.service';
import { BoutiquesService } from './boutiques.service';
import { environment } from '../../../environments/environment';

export interface ReponseConnexion {
  access: string;
  refresh: string;
  role: string;
  username: string;
  boutique_id: number | null;
  boutique_nom: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private apiUrl = environment.apiUrl;

  constructor(
    private http: HttpClient,
    private router: Router,
    private panierService: PanierService,
    private themeService: ThemeService,
    private vocalService: VocalService,
    private boutiquesService: BoutiquesService
  ) {}

  connexion(username: string, password: string): Observable<ReponseConnexion> {
    return this.http.post<ReponseConnexion>(
      `${this.apiUrl}/auth/login/`,
      { username, password }
    ).pipe(
      tap(reponse => {
        localStorage.setItem('access_token', reponse.access);
        localStorage.setItem('refresh_token', reponse.refresh);
        localStorage.setItem('role', reponse.role);
        localStorage.setItem('username', reponse.username);
        localStorage.setItem('boutique_id', String(reponse.boutique_id || ''));
        localStorage.setItem('boutique_nom', reponse.boutique_nom || '');

        this.panierService.vider();
        this.chargerApparenceBoutique();
      })
    );
  }

  chargerApparenceBoutique(): void {
    this.boutiquesService.obtenirMaBoutique().subscribe({
      next: (data) => {
        const b = data[0];

        if (!b) {
          this.themeService.reinitialiser();
          return;
        }

        this.themeService.definir({
          type: b.apparence_type || 'defaut',
          couleur: b.apparence_couleur || '#F7F5F0',
          image: b.fond_image || null,
          flou: b.apparence_flou ?? 14,
          assombrissement: b.apparence_assombrissement ?? 10,
          texteAgrandi: !!b.texte_agrandi,
        });

        this.vocalService.definir(b.vocal_actif !== false);
      },
      error: () => {}
    });
  }

  inscription(donnees: any): Observable<any> {
    return this.http.post<any>(
      `${this.apiUrl}/auth/inscription/`,
      donnees
    );
  }

  deconnexion(): void {
    this.panierService.vider();
    localStorage.clear();
    this.themeService.reinitialiser();
    this.router.navigate(['/login']);
  }

  estConnecte(): boolean {
    return !!localStorage.getItem('access_token');
  }

  obtenirToken(): string | null {
    return localStorage.getItem('access_token');
  }

  obtenirRole(): string | null {
    return localStorage.getItem('role');
  }

  obtenirNomUtilisateur(): string | null {
    return localStorage.getItem('username');
  }

  obtenirNomBoutique(): string | null {
    return localStorage.getItem('boutique_nom');
  }

  peutGerer(): boolean {
    const role = this.obtenirRole();
    return role === 'PROPRIETAIRE' || role === 'GERANT';
  }

  peutGererEquipe(): boolean {
    return this.obtenirRole() === 'PROPRIETAIRE';
  }

}