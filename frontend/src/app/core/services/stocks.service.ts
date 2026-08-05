import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class StocksService {

  private apiUrl = `${environment.apiUrl}/stocks`;

  constructor(private http: HttpClient) {}


  private extraireListe(reponse: any): any[] {
    return Array.isArray(reponse)
      ? reponse
      : (reponse?.results || []);
  }


  obtenirStocks(): Observable<any[]> {

    return this.http.get<any>(
      `${this.apiUrl}/liste/`
    ).pipe(
      map((reponse) => this.extraireListe(reponse))
    );

  }


  obtenirAlertes(): Observable<any[]> {

    return this.http.get<any>(
      `${this.apiUrl}/liste/alertes/`
    ).pipe(
      map((reponse) => this.extraireListe(reponse))
    );

  }


  ajusterStock(
    donnees: {
      produit_id: number;
      quantite: number;
      type_ajustement: string;
      motif: string;
    }
  ): Observable<any> {

    return this.http.post(
      `${this.apiUrl}/liste/ajuster/`,
      donnees
    );

  }


  obtenirMouvements(): Observable<any[]> {

    return this.http.get<any>(
      `${this.apiUrl}/mouvements/`
    ).pipe(
      map((reponse) => this.extraireListe(reponse))
    );

  }

}