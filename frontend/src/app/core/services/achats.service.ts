import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AchatsService {

  private apiUrl = `${environment.apiUrl}/achats`;

  constructor(private http: HttpClient) {}

  private extraireListe(reponse: any): any[] {
    return Array.isArray(reponse) ? reponse : (reponse?.results || []);
  }

  obtenirAchats(): Observable<any[]> {
    return this.http.get<any>(`${this.apiUrl}/liste/`).pipe(
      map((reponse) => this.extraireListe(reponse))
    );
  }

  creerAchat(donnees: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/liste/`, donnees);
  }

  ajouterPaiement(id: number, montant: number): Observable<any> {
    return this.http.post<any>(
      `${this.apiUrl}/liste/${id}/ajouter_paiement/`,
      { montant }
    );
  }
}