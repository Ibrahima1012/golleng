import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { VocalService } from '../../core/services/vocal.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  username: string = '';
  password: string = '';
  messageErreur: string = '';
  chargement: boolean = false;

  constructor(
    private authService: AuthService,
    private vocalService: VocalService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.vocalService.lire('Bienvenue sur Golleng. Veuillez entrer votre nom d\'utilisateur et votre mot de passe.');
  }

  seConnecter(): void {
    if (!this.username || !this.password) {
      this.messageErreur = 'Veuillez remplir tous les champs.';
      this.vocalService.lire(this.messageErreur);
      return;
    }

    this.chargement = true;
    this.messageErreur = '';

    this.authService.connexion(this.username, this.password).subscribe({
      next: () => {
        this.chargement = false;
        this.vocalService.lire('Connexion réussie. Bienvenue.');
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.chargement = false;
        this.messageErreur = 'Nom d\'utilisateur ou mot de passe incorrect.';
        this.vocalService.lire(this.messageErreur);
      }
    });
  }
}