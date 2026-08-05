import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface LignePanier {
  produit: number;
  produit_nom: string;
  produit_image?: string;
  quantite: number;
  prix_unitaire: number;
  sous_total: number;
  stock_disponible: number;
}

@Injectable({ providedIn: 'root' })
export class PanierService {
  private lignesSubject = new BehaviorSubject<LignePanier[]>([]);
  lignes$ = this.lignesSubject.asObservable();

  obtenirLignes(): LignePanier[] {
    return this.lignesSubject.value;
  }

  ajouter(produit: {
    id: number;
    nom: string;
    image?: string;
    prix_vente: number;
    quantite_stock?: number;
  }): void {
    const lignes = [...this.lignesSubject.value];
    const existante = lignes.find(l => l.produit === produit.id);

    if (existante) {
      existante.quantite += 1;
      existante.sous_total = existante.quantite * existante.prix_unitaire;
    } else {
      lignes.push({
        produit: produit.id,
        produit_nom: produit.nom,
        produit_image: produit.image,
        quantite: 1,
        prix_unitaire: produit.prix_vente,
        sous_total: produit.prix_vente,
        stock_disponible: produit.quantite_stock ?? 0,
      });
    }

    this.lignesSubject.next(lignes);
  }

  modifierQuantite(produitId: number, delta: number): void {
    const lignes = [...this.lignesSubject.value];
    const ligne = lignes.find(l => l.produit === produitId);

    if (ligne) {
      ligne.quantite = Math.max(1, ligne.quantite + delta);
      ligne.sous_total = ligne.quantite * ligne.prix_unitaire;
      this.lignesSubject.next(lignes);
    }
  }

  retirer(produitId: number): void {
    this.lignesSubject.next(
      this.lignesSubject.value.filter(l => l.produit !== produitId)
    );
  }

  vider(): void {
    this.lignesSubject.next([]);
  }

  get nombreArticles(): number {
    return this.lignesSubject.value.reduce(
      (s, l) => s + l.quantite,
      0
    );
  }

  get total(): number {
    return this.lignesSubject.value.reduce(
      (s, l) => s + l.sous_total,
      0
    );
  }
}