import { Component, OnInit, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ProduitsService, Produit } from '../../../core/services/produits.service';
import { VocalService } from '../../../core/services/vocal.service';
import JsBarcode from 'jsbarcode';

@Component({
  selector: 'app-produit-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './produit-form.component.html',
  styleUrl: './produit-form.component.scss'
})
export class ProduitFormComponent implements OnInit {
  produit: Partial<Produit> = {
    nom: '', description: '', prix_achat: 0, prix_vente: 0,
    seuil_alerte: 5, actif: true, categorie: null, marque: null, unite: null
  };

  produitId: number | null = null;
  modeEdition: boolean = false;

  categories: any[] = [];
  marques: any[] = [];
  unites: any[] = [];

  fichierImage: File | null = null;
  previsualisationImage: string | null = null;

  // Pour la création rapide de catégorie/marque/unité
  afficherNouvelleCategorie = false;
  afficherNouvelleMarque = false;
  afficherNouvelleUnite = false;
  nouvelleCategorieNom = '';
  nouvelleMarqueNom = '';
  nouvelleUniteNom = '';
  nouvelleUniteAbrev = '';

  chargement = false;
  messageErreur = '';
  codeBarreGenere: string | null = null;

  constructor(
    private produitsService: ProduitsService,
    private vocalService: VocalService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.chargerListesReference();

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.produitId = +idParam;
      this.modeEdition = true;
      this.chargerProduit(this.produitId);
      this.vocalService.lire('Modification du produit.');
    } else {
      this.vocalService.lire('Ajout d\'un nouveau produit. Remplissez le nom, le prix d\'achat et le prix de vente.');
    }
  }

  chargerListesReference(): void {
    this.produitsService.obtenirCategories().subscribe(data => this.categories = data);
    this.produitsService.obtenirMarques().subscribe(data => this.marques = data);
    this.produitsService.obtenirUnites().subscribe(data => this.unites = data);
  }

  chargerProduit(id: number): void {
    this.produitsService.obtenirProduit(id).subscribe(data => {
      this.produit = data;
      this.previsualisationImage = data.image || null;
      if (data.code_barre) {
        this.codeBarreGenere = data.code_barre;
        setTimeout(() => this.dessinerCodeBarre(), 100);
      }
    });
  }

  onImageSelectionnee(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      this.fichierImage = input.files[0];
      const lecteur = new FileReader();
      lecteur.onload = () => this.previsualisationImage = lecteur.result as string;
      lecteur.readAsDataURL(this.fichierImage);
    }
  }

  genererCodeBarre(): void {
    // Génère un code-barres unique basé sur l'horodatage (simple et efficace pour un débutant)
    const code = `GLG${Date.now().toString().slice(-10)}`;
    this.produit.code_barre = code;
    this.codeBarreGenere = code;
    setTimeout(() => this.dessinerCodeBarre(), 100);
    this.vocalService.lire('Code-barres généré.');
  }

  dessinerCodeBarre(): void {
    if (!this.codeBarreGenere) return;
    try {
      JsBarcode('#svg-code-barre', this.codeBarreGenere, {
        format: 'CODE128', width: 2, height: 60, displayValue: true, fontSize: 14
      });
    } catch (e) { /* code invalide, on ignore */ }
  }

  imprimerCodeBarre(): void {
    const contenu = document.getElementById('zone-impression-barre')?.innerHTML;
    const fenetre = window.open('', '_blank', 'width=400,height=300');
    if (fenetre && contenu) {
      fenetre.document.write(`
        <html><head><title>Code-barres</title></head>
        <body style="text-align:center; font-family:sans-serif; padding-top:20px;">
          <h3>${this.produit.nom}</h3>
          ${contenu}
        </body></html>
      `);
      fenetre.document.close();
      fenetre.print();
    }
  }

  // --- Création rapide de catégorie/marque/unité sans quitter le formulaire ---

  creerCategorie(): void {
    if (!this.nouvelleCategorieNom.trim()) return;
    this.produitsService.creerCategorie(this.nouvelleCategorieNom).subscribe(nouvelle => {
      this.categories.push(nouvelle);
      this.produit.categorie = nouvelle.id;
      this.nouvelleCategorieNom = '';
      this.afficherNouvelleCategorie = false;
      this.vocalService.lire('Catégorie ajoutée.');
    });
  }

  creerMarque(): void {
    if (!this.nouvelleMarqueNom.trim()) return;
    this.produitsService.creerMarque(this.nouvelleMarqueNom).subscribe(nouvelle => {
      this.marques.push(nouvelle);
      this.produit.marque = nouvelle.id;
      this.nouvelleMarqueNom = '';
      this.afficherNouvelleMarque = false;
      this.vocalService.lire('Marque ajoutée.');
    });
  }

  creerUnite(): void {
    if (!this.nouvelleUniteNom.trim() || !this.nouvelleUniteAbrev.trim()) return;
    this.produitsService.creerUnite(this.nouvelleUniteNom, this.nouvelleUniteAbrev).subscribe(nouvelle => {
      this.unites.push(nouvelle);
      this.produit.unite = nouvelle.id;
      this.nouvelleUniteNom = '';
      this.nouvelleUniteAbrev = '';
      this.afficherNouvelleUnite = false;
      this.vocalService.lire('Unité ajoutée.');
    });
  }

  // --- Sauvegarde du produit ---

  enregistrer(): void {
    if (!this.produit.nom || !this.produit.prix_vente) {
      this.messageErreur = 'Le nom et le prix de vente sont obligatoires.';
      this.vocalService.lire(this.messageErreur);
      return;
    }

    this.chargement = true;
    const formData = new FormData();
    formData.append('nom', this.produit.nom || '');
    formData.append('description', this.produit.description || '');
    formData.append('prix_achat', String(this.produit.prix_achat || 0));
    formData.append('prix_vente', String(this.produit.prix_vente || 0));
    formData.append('seuil_alerte', String(this.produit.seuil_alerte || 5));
    formData.append('actif', String(this.produit.actif));
    if (this.produit.categorie) formData.append('categorie', String(this.produit.categorie));
    if (this.produit.marque) formData.append('marque', String(this.produit.marque));
    if (this.produit.unite) formData.append('unite', String(this.produit.unite));
    if (this.produit.code_barre) formData.append('code_barre', this.produit.code_barre);
    if (this.fichierImage) formData.append('image', this.fichierImage);

    const operation = this.modeEdition && this.produitId
      ? this.produitsService.modifierProduit(this.produitId, formData)
      : this.produitsService.creerProduit(formData);

operation.subscribe({
      next: () => {
        this.chargement = false;
        this.vocalService.lire('Produit enregistré avec succès.');
        this.router.navigate(['/produits']);
      },
      error: (err) => {
        console.error('DÉTAIL DE L\'ERREUR :', err.error);
        this.chargement = false;
        this.messageErreur = 'Erreur lors de l\'enregistrement. Vérifiez les champs.';
        this.vocalService.lire(this.messageErreur);
      }
    });
    }

  annuler(): void {
    this.router.navigate(['/produits']);
  }
}