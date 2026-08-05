import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { RouterOutlet, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { SidebarComponent } from './layout/sidebar/sidebar.component';
import { AuthService } from './core/services/auth.service';
import { ThemeService } from './core/services/theme.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule, SidebarComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class App implements OnInit {
  constructor(
    public authService: AuthService,
    public router: Router,
    public themeService: ThemeService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.themeService.config$.subscribe(config => {
      document.body.classList.toggle('mode-grand-texte', config.texteAgrandi);
      this.cdr.detectChanges();
    });

    if (this.authService.estConnecte()) {
      this.authService.chargerApparenceBoutique();
    }
  }

  get afficherSidebar(): boolean {
    return this.authService.estConnecte() && this.router.url !== '/login';
  }
}