import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FournisseursService } from '../../core/services/fournisseurs.service';
import { VocalService } from '../../core/services/vocal.service';

@Component({
  selector: 'app-fournisseurs',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './fournisseurs.component.html',
  styleUrl: './fournisseurs.component.scss'
})
export class FournisseursComponent implements OnInit {
  fournisseurs: any[] = [];
  chargement = true;
  afficherFormulaire = false;
  nouveauFournisseur = { nom: '', telephone: '', email: '', adresse: '' };
  fournisseurASupprimer: any = null;

  constructor(
    private fournisseursService: FournisseursService,
    private vocalService: VocalService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.vocalService.lire('Liste de vos fournisseurs.');
    this.chargerFournisseurs();
  }

  chargerFournisseurs(): void {
    this.chargement = true;
    this.fournisseursService.obtenirFournisseurs().subscribe({
      next: (data) => {
        this.fournisseurs = data;
        this.chargement = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('ERREUR FOURNISSEURS :', err.status, err.error);
        this.chargement = false;
        this.cdr.detectChanges();
      }
    });
  }

  ouvrirFormulaire(): void {
    this.afficherFormulaire = true;
    this.nouveauFournisseur = { nom: '', telephone: '', email: '', adresse: '' };
  }

  fermerFormulaire(): void { this.afficherFormulaire = false; }

  enregistrer(): void {
    if (!this.nouveauFournisseur.nom.trim()) {
      this.vocalService.lire('Le nom du fournisseur est obligatoire.');
      return;
    }
    this.fournisseursService.creerFournisseur(this.nouveauFournisseur).subscribe({
      next: () => {
        this.vocalService.lire('Fournisseur ajouté.');
        this.fermerFormulaire();
        this.chargerFournisseurs();
      },
      error: (err) => console.error('ERREUR CREATION FOURNISSEUR :', err.status, err.error)
    });
  }

  demanderSuppression(f: any): void { this.fournisseurASupprimer = f; }
  annulerSuppression(): void { this.fournisseurASupprimer = null; }

  confirmerSuppression(): void {
    this.fournisseursService.supprimerFournisseur(this.fournisseurASupprimer.id).subscribe({
      next: () => {
        this.vocalService.lire('Fournisseur supprimé.');
        this.fournisseurASupprimer = null;
        this.chargerFournisseurs();
      },
      error: (err) => console.error('ERREUR SUPPRESSION FOURNISSEUR :', err.status, err.error)
    });
  }
}