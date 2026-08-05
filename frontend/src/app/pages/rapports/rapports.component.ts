import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { VentesService } from '../../core/services/ventes.service';
import { VocalService } from '../../core/services/vocal.service';

@Component({
  selector: 'app-rapports',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './rapports.component.html',
  styleUrl: './rapports.component.scss'
})
export class RapportsComponent implements OnInit {
  rapport: any = null;
  chargement = true;
  periodeActive: string = 'mois';

  constructor(
    private ventesService: VentesService,
    private vocalService: VocalService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.vocalService.lire('Rapports de votre boutique.');
    this.chargerRapport('mois');
  }

  chargerRapport(periode: string): void {
    this.periodeActive = periode;
    this.chargement = true;

    const aujourdhui = new Date();
    let debut = new Date();

    switch (periode) {
      case 'jour':
        debut = new Date(aujourdhui);
        break;
      case 'semaine':
        debut = new Date(aujourdhui);
        debut.setDate(aujourdhui.getDate() - 7);
        break;
      case 'mois':
        debut = new Date(aujourdhui.getFullYear(), aujourdhui.getMonth(), 1);
        break;
      case 'annee':
        debut = new Date(aujourdhui.getFullYear(), 0, 1);
        break;
    }

    const formatDate = (d: Date) => d.toISOString().split('T')[0];

    this.ventesService.obtenirRapport(formatDate(debut), formatDate(aujourdhui)).subscribe({
      next: (data) => {
        this.rapport = data;
        this.chargement = false;
        this.lireResume();
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('ERREUR RAPPORT :', err.status, err.error);
        this.chargement = false;
        this.cdr.detectChanges();
      }
    });
  }

  lireResume(): void {
    if (!this.rapport) return;
    const message = `${this.rapport.nombre_ventes} ventes réalisées, pour un total de ${this.formatMontant(this.rapport.chiffre_affaires_total)} francs.`;
    this.vocalService.lire(message);
  }

  formatMontant(valeur: number): string {
    return new Intl.NumberFormat('fr-FR').format(valeur);
  }

  get produitMaxCA(): number {
    if (!this.rapport?.top_produits?.length) return 1;
    return Math.max(...this.rapport.top_produits.map((p: any) => p.chiffre_affaires));
  }

  pourcentageBarre(montant: number): number {
    return Math.round((montant / this.produitMaxCA) * 100);
  }
}