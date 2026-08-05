import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface Produit {
  id?: number;
  nom: string;
  description?: string;
  image?: string;
  categorie?: number | null;
  categorie_nom?: string;
  marque?: number | null;
  marque_nom?: string;
  unite?: number | null;
  unite_nom?: string;
  code_barre?: string;
  reference?: string;
  prix_achat: number;
  prix_vente: number;
  seuil_alerte: number;
  actif: boolean;
  quantite_stock?: number;
}

@Injectable({
  providedIn: 'root'
})
export class ProduitsService {

  private apiUrl = `${environment.apiUrl}/produits`;

  constructor(private http: HttpClient) {}

  private extraireListe(reponse: any): any[] {
    return Array.isArray(reponse)
      ? reponse
      : (reponse?.results || []);
  }


  obtenirProduits(recherche: string = ''): Observable<Produit[]> {

    const params = recherche
      ? `?search=${recherche}`
      : '';

    return this.http.get<any>(
      `${this.apiUrl}/liste/${params}`
    ).pipe(
      map((reponse) => this.extraireListe(reponse))
    );
  }


  obtenirProduit(id: number): Observable<Produit> {

    return this.http.get<Produit>(
      `${this.apiUrl}/liste/${id}/`
    );

  }


  creerProduit(donnees: FormData): Observable<Produit> {

    return this.http.post<Produit>(
      `${this.apiUrl}/liste/`,
      donnees
    );

  }


  modifierProduit(
    id: number,
    donnees: FormData
  ): Observable<Produit> {

    return this.http.patch<Produit>(
      `${this.apiUrl}/liste/${id}/`,
      donnees
    );

  }


  supprimerProduit(id: number): Observable<any> {

    return this.http.delete(
      `${this.apiUrl}/liste/${id}/`
    );

  }


  obtenirCategories(): Observable<any[]> {

    return this.http.get<any>(
      `${this.apiUrl}/categories/`
    ).pipe(
      map((reponse) => this.extraireListe(reponse))
    );

  }


  creerCategorie(nom: string): Observable<any> {

    return this.http.post(
      `${this.apiUrl}/categories/`,
      { nom }
    );

  }


  obtenirMarques(): Observable<any[]> {

    return this.http.get<any>(
      `${this.apiUrl}/marques/`
    ).pipe(
      map((reponse) => this.extraireListe(reponse))
    );

  }


  creerMarque(nom: string): Observable<any> {

    return this.http.post(
      `${this.apiUrl}/marques/`,
      { nom }
    );

  }


  obtenirUnites(): Observable<any[]> {

    return this.http.get<any>(
      `${this.apiUrl}/unites/`
    ).pipe(
      map((reponse) => this.extraireListe(reponse))
    );

  }


  creerUnite(
    nom: string,
    abreviation: string
  ): Observable<any> {

    return this.http.post(
      `${this.apiUrl}/unites/`,
      {
        nom,
        abreviation
      }
    );

  }

}