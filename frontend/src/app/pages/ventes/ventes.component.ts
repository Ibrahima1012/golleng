import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { VentesService } from '../../core/services/ventes.service';
import { BoutiquesService } from '../../core/services/boutiques.service';
import { AuthService } from '../../core/services/auth.service';
import { VocalService } from '../../core/services/vocal.service';

@Component({
  selector: 'app-ventes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ventes.component.html',
  styleUrl: './ventes.component.scss'
})
export class VentesComponent implements OnInit {
  ongletActif: 'toutes' | 'creances' = 'toutes';

  ventes: any[] = [];
  chargement = true;
  boutique: any = null;

  creances: any = null;
  chargementCreances = true;

  venteAAnnuler: any = null;
  motifAnnulation = '';

  venteAImprimer: any = null;

  venteAPayer: any = null;
  montantComplementVente = 0;
  modePaiementComplement = 'ESPECES';

  venteACorrigier: any = null;
  montantCorrige = 0;

  constructor(
    public authService: AuthService,
    private ventesService: VentesService,
    private boutiquesService: BoutiquesService,
    private vocalService: VocalService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.vocalService.lire('Historique de vos ventes.');
    this.chargerVentes();
    this.boutiquesService.obtenirMaBoutique().subscribe({
      next: (data) => { this.boutique = data[0] || null; this.cdr.detectChanges(); },
      error: (err) => console.error('ERREUR BOUTIQUE :', err.status, err.error)
    });
  }

  chargerVentes(): void {
    this.chargement = true;
    this.ventesService.obtenirVentes().subscribe({
      next: (data) => { this.ventes = data; this.chargement = false; this.cdr.detectChanges(); },
      error: (err) => { console.error('ERREUR VENTES :', err.status, err.error); this.chargement = false; this.cdr.detectChanges(); }
    });
  }

  changerOnglet(o: 'toutes' | 'creances'): void {
    this.ongletActif = o;
    if (o === 'creances') this.chargerCreances();
  }

  chargerCreances(): void {
    this.chargementCreances = true;
    this.ventesService.obtenirCreances().subscribe({
      next: (data) => { this.creances = data; this.chargementCreances = false; this.cdr.detectChanges(); },
      error: (err) => { console.error('ERREUR CREANCES :', err.status, err.error); this.chargementCreances = false; this.cdr.detectChanges(); }
    });
  }

  voirRecu(vente: any): void { this.venteAImprimer = vente; }
  fermerRecu(): void { this.venteAImprimer = null; }

  ouvrirAnnulation(vente: any): void { this.venteAAnnuler = vente; this.motifAnnulation = ''; }
  fermerAnnulation(): void { this.venteAAnnuler = null; }

  confirmerAnnulation(): void {
    if (!this.motifAnnulation.trim()) {
      this.vocalService.lire('Veuillez indiquer un motif d\'annulation.');
      return;
    }
    this.ventesService.annulerVente(this.venteAAnnuler.id, this.motifAnnulation).subscribe({
      next: () => {
        this.vocalService.lire('Vente annulée. Le stock a été remis à jour.');
        this.fermerAnnulation();
        this.chargerVentes();
      },
      error: (err) => {
        console.error('ERREUR ANNULATION :', err.status, err.error);
        this.vocalService.lire(err.error?.erreur || 'Erreur lors de l\'annulation.');
      }
    });
  }

  ouvrirPaiement(vente: any): void {
    this.venteAPayer = vente;
    this.montantComplementVente = vente.montant_restant;
    this.modePaiementComplement = 'ESPECES';
  }

  fermerPaiement(): void {
    this.venteAPayer = null;
    this.montantComplementVente = 0;
  }

  confirmerPaiement(): void {
    if (this.montantComplementVente <= 0) {
      this.vocalService.lire('Veuillez saisir un montant valide.');
      return;
    }
    this.ventesService.ajouterPaiement(this.venteAPayer.id, this.montantComplementVente, this.modePaiementComplement).subscribe({
      next: () => {
        this.vocalService.lire('Paiement enregistré.');
        this.fermerPaiement();
        this.chargerVentes();
        if (this.ongletActif === 'creances') this.chargerCreances();
      },
      error: (err) => {
        console.error('ERREUR PAIEMENT :', err.status, err.error);
        this.vocalService.lire(err.error?.erreur || 'Erreur lors de l\'enregistrement du paiement.');
      }
    });
  }

  ouvrirCorrection(vente: any): void {
    this.venteACorrigier = vente;
    this.montantCorrige = vente.montant_paye;
  }

  fermerCorrection(): void {
    this.venteACorrigier = null;
  }

  confirmerCorrection(): void {
    this.ventesService.corrigerPaiement(this.venteACorrigier.id, this.montantCorrige).subscribe({
      next: () => {
        this.vocalService.lire('Paiement corrigé.');
        this.fermerCorrection();
        this.chargerVentes();
        if (this.ongletActif === 'creances') this.chargerCreances();
      },
      error: (err) => {
        console.error('ERREUR CORRECTION :', err.status, err.error);
        this.vocalService.lire(err.error?.erreur || 'Erreur lors de la correction.');
      }
    });
  }

  imprimerRecu(): void {
    const contenu = document.getElementById('recu-historique')?.innerHTML;
    const fenetre = window.open('', '_blank', 'width=380,height=600');
    if (fenetre && contenu) {
      fenetre.document.write(`<html><head><title>Reçu</title><style>body{font-family:monospace;padding:16px;font-size:13px;}.ligne{display:flex;justify-content:space-between;margin:4px 0;}hr{border:none;border-top:1px dashed #000;}h3,.centre{text-align:center;}.slogan{text-align:center;font-style:italic;margin:2px 0 8px;}.logo-recu{max-width:80px;display:block;margin:0 auto 8px;}.mentions{font-size:10px;text-align:center;margin-top:10px;}</style></head><body>${contenu}</body></html>`);
      fenetre.document.close();
      fenetre.print();
    }
  }
}