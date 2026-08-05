import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AchatsService } from '../../core/services/achats.service';
import { FournisseursService } from '../../core/services/fournisseurs.service';
import { ProduitsService, Produit } from '../../core/services/produits.service';
import { BoutiquesService } from '../../core/services/boutiques.service';
import { VocalService } from '../../core/services/vocal.service';

@Component({
  selector: 'app-achats',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './achats.component.html',
  styleUrl: './achats.component.scss'
})
export class AchatsComponent implements OnInit {

  onglet: 'liste' | 'nouveau' = 'liste';
  achats: any[] = [];
  fournisseurs: any[] = [];
  chargement = true;
  boutique: any = null;

  fournisseurSelectionne: number | null = null;
  texteRecherche = '';
  produitsTrouves: Produit[] = [];
  panierAchat: {
    produit: number;
    produit_nom: string;
    quantite: number;
    prix_unitaire: number;
  }[] = [];

  montantPaye = 0;

  afficherNouveauFournisseur = false;
  nouveauFournisseurNom = '';
  nouveauFournisseurTel = '';

  achatAImprimer: any = null;

  // ==========================
  // Paiement complémentaire
  // ==========================
  achatAPayer: any = null;
  montantComplement = 0;

  constructor(
    private achatsService: AchatsService,
    private fournisseursService: FournisseursService,
    private produitsService: ProduitsService,
    private boutiquesService: BoutiquesService,
    private vocalService: VocalService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.vocalService.lire('Gestion des achats fournisseurs.');

    this.chargerAchats();

    this.fournisseursService.obtenirFournisseurs().subscribe({
      next: (data) => {
        this.fournisseurs = data;
        this.cdr.detectChanges();
      },
      error: (err) =>
        console.error('ERREUR FOURNISSEURS :', err.status, err.error)
    });

    this.boutiquesService.obtenirMaBoutique().subscribe({
      next: (data) => {
        this.boutique = data[0] || null;
        this.cdr.detectChanges();
      },
      error: (err) =>
        console.error('ERREUR BOUTIQUE :', err.status, err.error)
    });
  }

  chargerAchats(): void {
    this.chargement = true;

    this.achatsService.obtenirAchats().subscribe({
      next: (data) => {
        this.achats = data;
        this.chargement = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('ERREUR ACHATS :', err.status, err.error);
        this.chargement = false;
        this.cdr.detectChanges();
      }
    });
  }

  changerOnglet(o: 'liste' | 'nouveau'): void {
    this.onglet = o;
  }

  rechercherProduits(): void {
    if (this.texteRecherche.trim().length < 1) {
      this.produitsTrouves = [];
      return;
    }

    this.produitsService.obtenirProduits(this.texteRecherche).subscribe({
      next: (data) => {
        this.produitsTrouves = data.slice(0, 6);
        this.cdr.detectChanges();
      },
      error: (err) =>
        console.error('ERREUR RECHERCHE PRODUITS :', err.status, err.error)
    });
  }

  ajouterAuPanier(produit: Produit): void {
    this.panierAchat.push({
      produit: produit.id!,
      produit_nom: produit.nom,
      quantite: 1,
      prix_unitaire: produit.prix_achat
    });

    this.texteRecherche = '';
    this.produitsTrouves = [];
    this.cdr.detectChanges();
  }

  retirerLigne(index: number): void {
    this.panierAchat.splice(index, 1);
    this.cdr.detectChanges();
  }

  get totalAchat(): number {
    return this.panierAchat.reduce(
      (s, l) => s + l.quantite * l.prix_unitaire,
      0
    );
  }

  creerNouveauFournisseur(): void {
    if (!this.nouveauFournisseurNom.trim()) {
      return;
    }

    this.fournisseursService
      .creerFournisseur({
        nom: this.nouveauFournisseurNom,
        telephone: this.nouveauFournisseurTel
      })
      .subscribe({
        next: (f) => {
          this.fournisseurs.push(f);
          this.fournisseurSelectionne = f.id;
          this.afficherNouveauFournisseur = false;
          this.nouveauFournisseurNom = '';
          this.nouveauFournisseurTel = '';
          this.cdr.detectChanges();
        },
        error: (err) =>
          console.error(
            'ERREUR CREATION FOURNISSEUR :',
            err.status,
            err.error
          )
      });
  }

  validerAchat(): void {
    if (this.panierAchat.length === 0) {
      this.vocalService.lire('Ajoutez au moins un produit.');
      return;
    }

    const donnees = {
      fournisseur: this.fournisseurSelectionne,
      lignes: this.panierAchat.map((l) => ({
        produit: l.produit,
        quantite: l.quantite,
        prix_unitaire: l.prix_unitaire
      })),
      montant_paye: this.montantPaye
    };

    this.achatsService.creerAchat(donnees).subscribe({
      next: (achat) => {
        this.vocalService.lire(
          'Achat enregistré. Le stock a été mis à jour.'
        );

        this.panierAchat = [];
        this.montantPaye = 0;
        this.fournisseurSelectionne = null;
        this.onglet = 'liste';

        this.chargerAchats();

        this.achatAImprimer = achat;
      },
      error: (err) => {
        console.error(
          'ERREUR CREATION ACHAT :',
          err.status,
          err.error
        );
        this.vocalService.lire(
          "Erreur lors de l'enregistrement de l'achat."
        );
      }
    });
  }

  voirFacture(achat: any): void {
    this.achatAImprimer = achat;
  }

  fermerFacture(): void {
    this.achatAImprimer = null;
  }

  // ==========================
  // Paiement complémentaire
  // ==========================

  ouvrirPaiement(achat: any): void {
    this.achatAPayer = achat;
    this.montantComplement = achat.montant_restant;
  }

  fermerPaiement(): void {
    this.achatAPayer = null;
    this.montantComplement = 0;
  }

  confirmerPaiement(): void {
    if (this.montantComplement <= 0) {
      this.vocalService.lire('Veuillez saisir un montant valide.');
      return;
    }

    this.achatsService
      .ajouterPaiement(this.achatAPayer.id, this.montantComplement)
      .subscribe({
        next: () => {
          this.vocalService.lire('Paiement enregistré.');
          this.fermerPaiement();
          this.chargerAchats();
        },
        error: (err) => {
          console.error(
            'ERREUR PAIEMENT :',
            err.status,
            err.error
          );

          this.vocalService.lire(
            err.error?.erreur ||
              "Erreur lors de l'enregistrement du paiement."
          );
        }
      });
  }

  imprimerFacture(): void {
    const contenu =
      document.getElementById('facture-impression')?.innerHTML;

    const fenetre = window.open(
      '',
      '_blank',
      'width=380,height=600'
    );

    if (fenetre && contenu) {
      fenetre.document.write(`
        <html>
          <head>
            <title>Facture d'achat</title>
            <style>
              body {
                font-family: monospace;
                padding:16px;
                font-size:13px;
              }

              .ligne{
                display:flex;
                justify-content:space-between;
                margin:4px 0;
              }

              hr{
                border:none;
                border-top:1px dashed #000;
              }

              h3,
              .centre{
                text-align:center;
              }

              .slogan{
                text-align:center;
                font-style:italic;
                margin:2px 0 8px;
              }
            </style>
          </head>
          <body>
            ${contenu}
          </body>
        </html>
      `);

      fenetre.document.close();
      fenetre.print();
    }
  }
}