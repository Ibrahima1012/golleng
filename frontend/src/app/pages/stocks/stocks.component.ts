import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StocksService } from '../../core/services/stocks.service';
import { VocalService } from '../../core/services/vocal.service';

@Component({
  selector: 'app-stocks',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './stocks.component.html',
  styleUrl: './stocks.component.scss'
})
export class StocksComponent implements OnInit {
  stocks: any[] = [];
  mouvements: any[] = [];
  ongletActif: 'stocks' | 'historique' = 'stocks';
  chargement = true;

  produitAAjuster: any = null;
  typeAjustement: 'AJUSTEMENT_POSITIF' | 'AJUSTEMENT_NEGATIF' = 'AJUSTEMENT_POSITIF';
  quantiteAjustement: number = 1;
  motifAjustement: string = '';

  constructor(
    private stocksService: StocksService,
    private vocalService: VocalService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.vocalService.lire('Gestion des stocks.');
    this.chargerStocks();
  }

  chargerStocks(): void {
    this.chargement = true;
    this.stocksService.obtenirStocks().subscribe({
      next: (data: any) => {
        this.stocks = data;
        this.chargement = false;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        console.error('ERREUR STOCKS :', err.status, err.error);
        this.chargement = false;
        this.cdr.detectChanges();
      }
    });
  }

  changerOnglet(onglet: 'stocks' | 'historique'): void {
    this.ongletActif = onglet;
    if (onglet === 'historique' && this.mouvements.length === 0) {
      this.stocksService.obtenirMouvements().subscribe({
        next: (data: any) => {
          this.mouvements = data;
          this.cdr.detectChanges();
        },
        error: (err: any) => console.error('ERREUR MOUVEMENTS :', err.status, err.error)
      });
    }
  }

  ouvrirAjustement(stock: any): void {
    this.produitAAjuster = stock;
    this.typeAjustement = 'AJUSTEMENT_POSITIF';
    this.quantiteAjustement = 1;
    this.motifAjustement = '';
  }

  fermerAjustement(): void {
    this.produitAAjuster = null;
  }

  confirmerAjustement(): void {
    if (!this.motifAjustement.trim()) {
      this.vocalService.lire('Veuillez indiquer un motif pour cet ajustement.');
      return;
    }
    this.stocksService.ajusterStock({
      produit_id: this.produitAAjuster.produit,
      quantite: this.quantiteAjustement,
      type_ajustement: this.typeAjustement,
      motif: this.motifAjustement
    }).subscribe({
      next: () => {
        this.vocalService.lire('Stock ajusté avec succès.');
        this.fermerAjustement();
        this.chargerStocks();
      },
      error: (err) => {
        console.error('ERREUR AJUSTEMENT :', err.status, err.error);
        this.vocalService.lire('Erreur lors de l\'ajustement.');
      }
    });
  }

  traductionMouvement(type: string): string {
    const traductions: any = {
      ENTREE_ACHAT: '📥 Entrée (achat)',
      SORTIE_VENTE: '📤 Sortie (vente)',
      AJUSTEMENT_POSITIF: '➕ Ajustement positif',
      AJUSTEMENT_NEGATIF: '➖ Ajustement négatif',
      RETOUR_CLIENT: '↩️ Retour client'
    };
    return traductions[type] || type;
  }
}