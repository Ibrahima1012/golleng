import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface StatistiquesDashboard {
  ca_jour: number;
  ca_mois: number;
  ca_annee: number;
  nombre_ventes_jour: number;
  nombre_produits_en_alerte: number;
  produits_en_alerte: {
    id: number;
    nom: string;
    quantite: number;
    seuil: number;
  }[];
  total_creances: number;
  devise: string;
}


export interface LignePanier {
  produit: number;
  produit_nom: string;
  quantite: number;
  prix_unitaire: number;
  sous_total: number;
}


@Injectable({
  providedIn: 'root'
})
export class VentesService {

  private apiUrl = `${environment.apiUrl}/ventes`;


  constructor(private http: HttpClient) {}


  private extraireListe(reponse: any): any[] {

    return Array.isArray(reponse)
      ? reponse
      : (reponse?.results || []);

  }


  obtenirStatistiquesDashboard(): Observable<StatistiquesDashboard> {

    return this.http.get<StatistiquesDashboard>(
      `${this.apiUrl}/statistiques/`
    );

  }


  obtenirVentes(): Observable<any[]> {

    return this.http.get<any>(
      `${this.apiUrl}/liste/`
    ).pipe(
      map((r) => this.extraireListe(r))
    );

  }


  creerVente(
    donnees: {
      client: number | null;
      lignes: any[];
      montant_paye: number;
      mode_paiement: string;
    }
  ): Observable<any> {

    return this.http.post(
      `${this.apiUrl}/liste/`,
      donnees
    );

  }


  annulerVente(
    id: number,
    motif: string
  ): Observable<any> {

    return this.http.post(
      `${this.apiUrl}/liste/${id}/annuler/`,
      { motif }
    );

  }


  ajouterPaiement(
    id: number,
    montant: number,
    modePaiement: string = 'ESPECES'
  ): Observable<any> {

    return this.http.post(
      `${this.apiUrl}/liste/${id}/ajouter_paiement/`,
      {
        montant,
        mode_paiement: modePaiement
      }
    );

  }


  corrigerPaiement(
    id: number,
    montantPaye: number
  ): Observable<any> {

    return this.http.post(
      `${this.apiUrl}/liste/${id}/corriger_paiement/`,
      {
        montant_paye: montantPaye
      }
    );

  }


  obtenirCreances(): Observable<any> {

    return this.http.get(
      `${this.apiUrl}/liste/creances/`
    );

  }


  obtenirRapport(
    dateDebut: string,
    dateFin: string
  ): Observable<any> {

    return this.http.get(
      `${this.apiUrl}/rapport/?date_debut=${dateDebut}&date_fin=${dateFin}`
    );

  }

}