import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class FournisseursService {

  private apiUrl = `${environment.apiUrl}/fournisseurs`;

  constructor(private http: HttpClient) {}

  private extraireListe(reponse: any): any[] {
    return Array.isArray(reponse)
      ? reponse
      : (reponse?.results || []);
  }

  obtenirFournisseurs(): Observable<any[]> {
    return this.http.get<any>(`${this.apiUrl}/liste/`).pipe(
      map((reponse) => this.extraireListe(reponse))
    );
  }

  creerFournisseur(donnees: any): Observable<any> {
    return this.http.post<any>(
      `${this.apiUrl}/liste/`,
      donnees
    );
  }

  supprimerFournisseur(id: number): Observable<any> {
    return this.http.delete<any>(
      `${this.apiUrl}/liste/${id}/`
    );
  }

}