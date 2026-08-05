import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ProduitsService, Produit } from '../../core/services/produits.service';
import { VentesService } from '../../core/services/ventes.service';
import { ClientsService } from '../../core/services/clients.service';
import { BoutiquesService } from '../../core/services/boutiques.service';
import { PanierService } from '../../core/services/panier.service';
import { VocalService } from '../../core/services/vocal.service';


@Component({
  selector: 'app-caisse',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './caisse.component.html',
  styleUrl: './caisse.component.scss'
})
export class CaisseComponent implements OnInit {

  texteRecherche: string = '';
  produitsTrouves: Produit[] = [];

  clients: any[] = [];
  clientSelectionne: number | null = null;

  modePaiement: string = 'ESPECES';
  montantRecu: number = 0;

  chargement = false;
  venteReussie: any = null;
  messageErreur = '';
  boutique: any = null;


  constructor(
    public panierService: PanierService,
    private produitsService: ProduitsService,
    private ventesService: VentesService,
    private clientsService: ClientsService,
    private boutiquesService: BoutiquesService,
    private vocalService: VocalService,
    private cdr: ChangeDetectorRef
  ) {}


  ngOnInit(): void {

    this.vocalService.lire(
      'Caisse. Recherchez un produit pour commencer une vente.'
    );


    this.panierService.lignes$.subscribe(() => {
      this.cdr.detectChanges();
    });


    this.clientsService.obtenirClients().subscribe({

      next: (data) => {
        this.clients = data;
        this.cdr.detectChanges();
      },

      error: (err) => {
        console.error(
          'ERREUR CLIENTS :',
          err.status,
          err.error
        );
      }

    });


    this.boutiquesService.obtenirMaBoutique().subscribe({

      next: (data) => {
        this.boutique = data[0] || null;
        this.cdr.detectChanges();
      },

      error: (err) => {
        console.error(
          'ERREUR BOUTIQUE :',
          err.status,
          err.error
        );
      }

    });

  }



  rechercherProduits(): void {

    if (this.texteRecherche.trim().length < 1) {

      this.produitsTrouves = [];
      return;

    }


    this.produitsService.obtenirProduits(
      this.texteRecherche
    ).subscribe({

      next: (data) => {

        this.produitsTrouves = data.slice(0, 6);
        this.cdr.detectChanges();

      },

      error: (err) => {

        console.error(
          'ERREUR RECHERCHE PRODUITS :',
          err.status,
          err.error
        );

      }

    });

  }



  ajouterAuPanier(produit: Produit): void {


    this.panierService.ajouter({

      id: produit.id!,
      nom: produit.nom,
      image: produit.image,
      prix_vente: produit.prix_vente,
      quantite_stock: produit.quantite_stock

    });


    this.texteRecherche = '';
    this.produitsTrouves = [];


    this.vocalService.lire(
      `${produit.nom} ajouté au panier.`
    );

  }



  /**
   * Correction :
   * Le HTML envoie maintenant une ligne complète.
   * On récupère donc l'id produit.
   */
  modifierQuantite(ligne: any, delta: number): void {

    this.panierService.modifierQuantite(
      ligne.produit,
      delta
    );

  }



  /**
   * Correction :
   * Le HTML envoie maintenant une ligne complète.
   */
  retirerLigne(ligne: any): void {

    this.panierService.retirer(
      ligne.produit
    );

  }



  get totalPanier(): number {

    return this.panierService.total;

  }



  get monnaieARendre(): number {

    return Math.max(
      0,
      this.montantRecu - this.totalPanier
    );

  }



  choisirModePaiement(mode: string): void {

    this.modePaiement = mode;


    if (mode !== 'ESPECES') {

      this.montantRecu = this.totalPanier;

    }

  }



  validerVente(): void {


    const lignes = this.panierService.obtenirLignes();


    if (lignes.length === 0) {

      this.messageErreur =
        'Le panier est vide.';

      this.vocalService.lire(
        this.messageErreur
      );

      return;

    }



    this.chargement = true;
    this.messageErreur = '';



    const donnees = {


      client: this.clientSelectionne,


      lignes: lignes.map(l => ({

        produit: l.produit,
        quantite: l.quantite,
        prix_unitaire: l.prix_unitaire

      })),


      montant_paye:
        this.modePaiement === 'CREDIT'
          ? 0
          : this.montantRecu,


      mode_paiement:
        this.modePaiement

    };



    this.ventesService.creerVente(
      donnees
    ).subscribe({


      next: (vente) => {


        this.chargement = false;

        this.venteReussie = vente;


        this.vocalService.lire(
          `Vente enregistrée. Facture ${vente.numero_facture}.`
        );


        this.panierService.vider();


        this.cdr.detectChanges();

      },



      error: (err) => {


        console.error(
          'ERREUR VENTE :',
          err.status,
          err.error
        );


        this.chargement = false;


        this.messageErreur =
          'Erreur lors de la vente. Vérifiez le stock disponible.';



        this.vocalService.lire(
          this.messageErreur
        );


        this.cdr.detectChanges();

      }


    });


  }




  imprimerRecu(): void {


    const contenu =
      document.getElementById(
        'recu-impression'
      )?.innerHTML;



    const fenetre =
      window.open(
        '',
        '_blank',
        'width=380,height=600'
      );



    if (fenetre && contenu) {


      fenetre.document.write(`

        <html>

        <head>

        <title>Reçu</title>


        <style>

        body {
          font-family: monospace;
          padding:16px;
          font-size:13px;
        }

        .ligne {
          display:flex;
          justify-content:space-between;
          margin:4px 0;
        }

        hr {
          border:none;
          border-top:1px dashed #000;
        }

        h3,
        .centre {
          text-align:center;
        }


        .slogan {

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





  nouvelleVente(): void {


    this.venteReussie = null;

    this.montantRecu = 0;

    this.clientSelectionne = null;

    this.modePaiement = 'ESPECES';


    this.vocalService.lire(
      'Nouvelle vente.'
    );


  }


}