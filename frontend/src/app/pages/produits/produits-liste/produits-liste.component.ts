import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ProduitsService, Produit } from '../../../core/services/produits.service';
import { PanierService } from '../../../core/services/panier.service';
import { VocalService } from '../../../core/services/vocal.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-produits-liste',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './produits-liste.component.html',
  styleUrl: './produits-liste.component.scss'
})
export class ProduitsListeComponent implements OnInit {
  tousLesProduits: Produit[] = [];
  produits: Produit[] = [];
  chargement: boolean = true;
  texteRecherche: string = '';
  produitASupprimer: Produit | null = null;
  produitDetail: Produit | null = null;

  panierOuvert = false;
  produitAnime: number | null = null;

  constructor(
    public authService: AuthService,
    public panierService: PanierService,
    private produitsService: ProduitsService,
    private vocalService: VocalService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.vocalService.lire('Liste de vos produits.');
    this.chargerProduits();
    this.panierService.lignes$.subscribe(() => this.cdr.detectChanges());
  }

  chargerProduits(): void {
    this.chargement = true;
    this.produitsService.obtenirProduits().subscribe({
      next: (data) => {
        this.tousLesProduits = data;
        this.produits = data;
        this.chargement = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('ERREUR LISTE PRODUITS :', err.status, err.error);
        this.chargement = false;
        this.cdr.detectChanges();
      }
    });
  }

  rechercher(): void {
    const texte = this.texteRecherche.trim().toLowerCase();
    if (!texte) {
      this.produits = this.tousLesProduits;
      return;
    }
    this.produits = this.tousLesProduits.filter(p =>
      p.nom.toLowerCase().includes(texte) ||
      (p.code_barre || '').toLowerCase().includes(texte) ||
      (p.categorie_nom || '').toLowerCase().includes(texte)
    );
  }

  ajouterProduit(): void { this.router.navigate(['/produits/nouveau']); }
  modifierProduit(produit: Produit): void { this.router.navigate(['/produits', produit.id, 'modifier']); }
  demanderSuppression(produit: Produit): void { this.produitASupprimer = produit; }
  annulerSuppression(): void { this.produitASupprimer = null; }

  confirmerSuppression(): void {
    if (!this.produitASupprimer?.id) return;
    this.produitsService.supprimerProduit(this.produitASupprimer.id).subscribe({
      next: () => {
        this.vocalService.lire('Produit supprimé.');
        this.produitASupprimer = null;
        this.chargerProduits();
      }
    });
  }

  estEnAlerte(produit: Produit): boolean {
    return (produit.quantite_stock ?? 0) <= produit.seuil_alerte;
  }

  estEnRupture(produit: Produit): boolean {
    return (produit.quantite_stock ?? 0) <= 0;
  }

  ajouterAuPanier(produit: Produit, event: Event): void {
    event.stopPropagation();
    if (this.estEnRupture(produit)) return;

    this.panierService.ajouter({
      id: produit.id!,
      nom: produit.nom,
      image: produit.image,
      prix_vente: produit.prix_vente,
      quantite_stock: produit.quantite_stock,
    });

    this.produitAnime = produit.id!;
    setTimeout(() => { this.produitAnime = null; this.cdr.detectChanges(); }, 400);
    this.vocalService.lire(`${produit.nom} ajouté au panier.`);
  }

  ouvrirDetail(produit: Produit): void { this.produitDetail = produit; }
  fermerDetail(): void { this.produitDetail = null; }

  basculerPanier(): void { this.panierOuvert = !this.panierOuvert; }

  modifierQuantitePanier(produitId: number, delta: number): void {
    this.panierService.modifierQuantite(produitId, delta);
  }

  retirerDuPanier(produitId: number): void {
    this.panierService.retirer(produitId);
  }

  allerVersCaisse(): void {
    this.router.navigate(['/caisse']);
  }
}