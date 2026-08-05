import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';

import { VentesService, StatistiquesDashboard } from '../../core/services/ventes.service';
import { VocalService } from '../../core/services/vocal.service';
import { AuthService } from '../../core/services/auth.service';


@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {

  stats: StatistiquesDashboard | null = null;

  chargement: boolean = true;

  nomBoutique: string = '';

  nomUtilisateur: string = '';

  messageAccesRefuse = false;


  constructor(
    private ventesService: VentesService,
    private vocalService: VocalService,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef
  ) {}


  ngOnInit(): void {

    this.route.queryParams.subscribe(params => {

      if (params['acces_refuse']) {

        this.messageAccesRefuse = true;

        this.vocalService.lire(
          'Accès refusé. Cette page est réservée aux gérants et propriétaires.'
        );

        setTimeout(() => {
          this.messageAccesRefuse = false;
        }, 5000);

      }

    });


    this.nomBoutique = this.authService.obtenirNomBoutique() || 'Ma Boutique';

    this.nomUtilisateur = this.authService.obtenirNomUtilisateur() || '';

    this.chargerStatistiques();

  }


  chargerStatistiques(): void {

    this.chargement = true;

    this.ventesService.obtenirStatistiquesDashboard().subscribe({

      next: (data) => {

        this.stats = data;

        this.chargement = false;

        this.lireResumeVocal();

        this.cdr.detectChanges();

      },

      error: (err) => {

        console.error(
          'ERREUR DASHBOARD :',
          err.status,
          err.error
        );

        this.chargement = false;

        this.cdr.detectChanges();

      }

    });

  }


  lireResumeVocal(): void {

    if (!this.stats) return;


    let message = `Chiffre d'affaires du jour : ${this.formatMontant(this.stats.ca_jour)} ${this.stats.devise}.`;


    if (this.stats.nombre_produits_en_alerte > 0) {

      message += ` Attention, ${this.stats.nombre_produits_en_alerte} produits sont en alerte de stock.`;

    }


    this.vocalService.lire(message);

  }


  lireEcranComplet(): void {

    this.lireResumeVocal();

  }


  formatMontant(valeur: number): string {

    return new Intl.NumberFormat('fr-FR').format(valeur);

  }


  allerA(chemin: string): void {

    this.router.navigate([chemin]);

  }


  seDeconnecter(): void {

    this.authService.deconnexion();

  }

}