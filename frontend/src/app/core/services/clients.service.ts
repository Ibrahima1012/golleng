import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ClientsService {

  private apiUrl = `${environment.apiUrl}/clients`;

  constructor(private http: HttpClient) {}

  private extraireListe(reponse: any): any[] {
    return Array.isArray(reponse)
      ? reponse
      : (reponse?.results || []);
  }

  obtenirClients(): Observable<any[]> {
    return this.http.get<any>(`${this.apiUrl}/liste/`).pipe(
      map((reponse) => this.extraireListe(reponse))
    );
  }

  creerClient(donnees: any): Observable<any> {
    return this.http.post<any>(
      `${this.apiUrl}/liste/`,
      donnees
    );
  }

  obtenirHistorique(id: number): Observable<any[]> {
    return this.http.get<any>(
      `${this.apiUrl}/liste/${id}/historique/`
    ).pipe(
      map((reponse) => this.extraireListe(reponse))
    );
  }

}