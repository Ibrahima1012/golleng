import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BoutiquesService } from '../../core/services/boutiques.service';
import { VocalService } from '../../core/services/vocal.service';
import { ThemeService } from '../../core/services/theme.service';

@Component({
  selector: 'app-parametres',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './parametres.component.html',
  styleUrl: './parametres.component.scss'
})
export class ParametresComponent implements OnInit {
  boutique: any = null;
  chargement = true;

  fichierLogo: File | null = null;
  previsualisationLogo: string | null = null;

  fichierFond: File | null = null;

  enregistrement = false;
  messageSucces = '';
  messageErreur = '';

  typesCommerce = [
    { valeur: 'BOUTIQUE_GENERALE', label: 'Boutique générale' },
    { valeur: 'SUPERMARCHE', label: 'Supermarché' },
    { valeur: 'PHARMACIE', label: 'Pharmacie' },
    { valeur: 'QUINCAILLERIE', label: 'Quincaillerie' },
    { valeur: 'LIBRAIRIE', label: 'Librairie' },
    { valeur: 'VETEMENTS', label: 'Magasin de vêtements' },
    { valeur: 'ELECTRONIQUE', label: "Boutique d'électronique" },
    { valeur: 'AUTRE', label: 'Autre' },
  ];

  couleursPredefinies = ['#F7F5F0', '#FFFFFF', '#111214', '#16234A', '#1F8A5F', '#3A2E27'];

  constructor(
    private boutiquesService: BoutiquesService,
    private vocalService: VocalService,
    private themeService: ThemeService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.vocalService.lire('Paramètres de votre boutique.');
    this.chargerBoutique();
  }

  chargerBoutique(): void {
    this.chargement = true;
    this.boutiquesService.obtenirMaBoutique().subscribe({
      next: (data) => {
        this.boutique = data[0] || null;
        this.previsualisationLogo = this.boutique?.logo || null;
        this.chargement = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('ERREUR CHARGEMENT BOUTIQUE :', err.status, err.error);
        this.messageErreur = 'Impossible de charger les paramètres.';
        this.chargement = false;
        this.cdr.detectChanges();
      }
    });
  }

  // ===== LOGO =====

  onLogoSelectionne(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || !input.files[0]) return;

    const fichier = input.files[0];
    if (fichier.size > 3 * 1024 * 1024) {
      this.vocalService.lire('Cette image est trop lourde. Choisissez une image de moins de 3 méga-octets.');
      return;
    }
    this.fichierLogo = fichier;

    const lecteur = new FileReader();
    lecteur.onload = () => {
      this.previsualisationLogo = lecteur.result as string;
      this.cdr.detectChanges();
    };
    lecteur.readAsDataURL(fichier);
  }

  // ===== APPARENCE (fond) =====

  choisirTypeApparence(type: 'defaut' | 'couleur' | 'image'): void {
    if (!this.boutique) return;
    this.boutique.apparence_type = type;
    this.enregistrerApparenceSeule();
  }

  choisirCouleur(couleur: string): void {
    if (!this.boutique) return;
    this.boutique.apparence_couleur = couleur;
    this.boutique.apparence_type = 'couleur';
    this.enregistrerApparenceSeule();
  }

  onImageFondSelectionnee(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || !input.files[0]) return;

    const fichier = input.files[0];
    if (fichier.size > 4 * 1024 * 1024) {
      this.vocalService.lire('Cette image est trop lourde. Choisissez une image de moins de 4 méga-octets.');
      return;
    }
    if (!this.boutique?.id) {
      this.vocalService.lire('Veuillez patienter, chargement en cours.');
      return;
    }

    this.fichierFond = fichier;
    this.boutique.apparence_type = 'image';
    this.enregistrerApparenceSeule();
  }

  changerFlou(valeur: number): void {
    if (!this.boutique) return;
    this.boutique.apparence_flou = valeur;
    this.enregistrerApparenceSeule();
  }

  changerAssombrissement(valeur: number): void {
    if (!this.boutique) return;
    this.boutique.apparence_assombrissement = valeur;
    this.enregistrerApparenceSeule();
  }

  basculerTailleTexte(): void {
    if (!this.boutique) return;
    this.boutique.texte_agrandi = !this.boutique.texte_agrandi;
    this.enregistrerApparenceSeule();
    this.vocalService.lire(this.boutique.texte_agrandi ? 'Grand texte activé.' : 'Grand texte désactivé.');
  }

  basculerVocal(): void {
    if (!this.boutique) return;
    this.boutique.vocal_actif = !this.boutique.vocal_actif;
    this.vocalService.definir(this.boutique.vocal_actif);
    this.enregistrerApparenceSeule();
    this.vocalService.lire(this.boutique.vocal_actif ? 'Guide vocal activé.' : 'Guide vocal désactivé.');
  }

  reinitialiserApparence(): void {
    if (!this.boutique) return;
    this.boutique.apparence_type = 'defaut';
    this.boutique.apparence_couleur = '#F7F5F0';
    this.boutique.apparence_flou = 14;
    this.boutique.apparence_assombrissement = 10;
    this.boutique.fond_image = null;
    this.fichierFond = null;
    this.enregistrerApparenceSeule();
    this.vocalService.lire('Apparence réinitialisée.');
  }

  /** Envoie IMMÉDIATEMENT et UNIQUEMENT les réglages d'apparence au serveur, puis met à jour le fond visible partout. */
  private enregistrerApparenceSeule(): void {
    if (!this.boutique?.id) return;

    const formData = new FormData();
    formData.append('apparence_type', this.boutique.apparence_type || 'defaut');
    formData.append('apparence_couleur', this.boutique.apparence_couleur || '#F7F5F0');
    formData.append('apparence_flou', String(this.boutique.apparence_flou ?? 14));
    formData.append('apparence_assombrissement', String(this.boutique.apparence_assombrissement ?? 10));
    formData.append('texte_agrandi', String(!!this.boutique.texte_agrandi));
    formData.append('vocal_actif', String(this.boutique.vocal_actif !== false));
    if (this.fichierFond) formData.append('fond_image', this.fichierFond);

    this.boutiquesService.modifierBoutique(this.boutique.id, formData).subscribe({
      next: (data) => {
        this.boutique.fond_image = data.fond_image;
        this.fichierFond = null;

        this.themeService.definir({
          type: data.apparence_type,
          couleur: data.apparence_couleur,
          image: data.fond_image || null,
          flou: data.apparence_flou,
          assombrissement: data.apparence_assombrissement,
          texteAgrandi: data.texte_agrandi,
        });

        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('ERREUR APPARENCE :', err.status, err.error);
        this.vocalService.lire('Erreur lors de l\'enregistrement de l\'apparence.');
        this.cdr.detectChanges();
      }
    });
  }

  // ===== INFORMATIONS GÉNÉRALES + FACTURATION (bouton unique "Enregistrer") =====

  enregistrer(): void {
    if (!this.boutique?.id) return;
    this.enregistrement = true;
    this.messageErreur = '';

    const formData = new FormData();
    formData.append('nom', this.boutique.nom || '');
    formData.append('type_commerce', this.boutique.type_commerce || 'BOUTIQUE_GENERALE');
    formData.append('adresse', this.boutique.adresse || '');
    formData.append('ville', this.boutique.ville || '');
    formData.append('telephone', this.boutique.telephone || '');
    formData.append('email', this.boutique.email || '');
    formData.append('slogan', this.boutique.slogan || '');
    formData.append('message_remerciement', this.boutique.message_remerciement || '');
    formData.append('numero_fiscal', this.boutique.numero_fiscal || '');
    formData.append('site_web', this.boutique.site_web || '');
    formData.append('mentions_legales', this.boutique.mentions_legales || '');

    formData.append('afficher_logo', String(!!this.boutique.afficher_logo));
    formData.append('afficher_telephone', String(!!this.boutique.afficher_telephone));
    formData.append('afficher_adresse', String(!!this.boutique.afficher_adresse));
    formData.append('afficher_email', String(!!this.boutique.afficher_email));
    formData.append('afficher_slogan', String(!!this.boutique.afficher_slogan));
    formData.append('afficher_numero_fiscal', String(!!this.boutique.afficher_numero_fiscal));
    formData.append('afficher_site_web', String(!!this.boutique.afficher_site_web));
    formData.append('afficher_message_remerciement', String(!!this.boutique.afficher_message_remerciement));
    formData.append('afficher_mentions_legales', String(!!this.boutique.afficher_mentions_legales));

    formData.append('devise_principale', this.boutique.devise_principale || 'FCFA');
    formData.append('seuil_alerte_stock_defaut', String(this.boutique.seuil_alerte_stock_defaut || 5));

    if (this.fichierLogo) formData.append('logo', this.fichierLogo);

    this.boutiquesService.modifierBoutique(this.boutique.id, formData).subscribe({
      next: (data) => {
        this.enregistrement = false;
        this.messageSucces = 'Informations enregistrées avec succès.';
        this.vocalService.lire(this.messageSucces);
        localStorage.setItem('boutique_nom', data.nom);
        this.fichierLogo = null;
        setTimeout(() => { this.messageSucces = ''; this.cdr.detectChanges(); }, 3000);
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('ERREUR ENREGISTREMENT :', err.status, err.error);
        this.enregistrement = false;
        this.messageErreur = 'Erreur lors de l\'enregistrement.';
        this.vocalService.lire(this.messageErreur);
        this.cdr.detectChanges();
      }
    });
  }
}