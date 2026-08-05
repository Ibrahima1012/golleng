import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClientsService } from '../../core/services/clients.service';
import { VocalService } from '../../core/services/vocal.service';

@Component({
  selector: 'app-clients',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './clients.component.html',
  styleUrl: './clients.component.scss'
})
export class ClientsComponent implements OnInit {
  clients: any[] = [];
  chargement = true;

  afficherFormulaire = false;
  nouveauClient = { nom: '', telephone: '', email: '', adresse: '' };

  clientHistorique: any = null;
  historiqueVentes: any[] = [];

  constructor(
    private clientsService: ClientsService,
    private vocalService: VocalService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.vocalService.lire('Liste de vos clients.');
    this.chargerClients();
  }

  chargerClients(): void {
    this.chargement = true;
    this.clientsService.obtenirClients().subscribe({
      next: (data) => {
        this.clients = data;
        this.chargement = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('ERREUR CLIENTS :', err.status, err.error);
        this.chargement = false;
        this.cdr.detectChanges();
      }
    });
  }

  ouvrirFormulaire(): void {
    this.afficherFormulaire = true;
    this.nouveauClient = { nom: '', telephone: '', email: '', adresse: '' };
  }

  fermerFormulaire(): void {
    this.afficherFormulaire = false;
  }

  enregistrerClient(): void {
    if (!this.nouveauClient.nom.trim()) {
      this.vocalService.lire('Le nom du client est obligatoire.');
      return;
    }
    this.clientsService.creerClient(this.nouveauClient).subscribe({
      next: () => {
        this.vocalService.lire('Client ajouté.');
        this.fermerFormulaire();
        this.chargerClients();
      },
      error: (err) => console.error('ERREUR CREATION CLIENT :', err.status, err.error)
    });
  }

  voirHistorique(client: any): void {
    this.clientHistorique = client;
    this.clientsService.obtenirHistorique(client.id).subscribe({
      next: (data) => {
        this.historiqueVentes = data;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('ERREUR HISTORIQUE :', err.status, err.error)
    });
  }

  fermerHistorique(): void {
    this.clientHistorique = null;
    this.historiqueVentes = [];
  }
}