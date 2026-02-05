import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Observable, Subscription } from 'rxjs';
import { AuthentificationService } from '../../services/authentification.service';
import { ThemeService } from '../../services/theme.service';

@Component({
  selector: 'app-en-tete',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './en-tete.html',
  styleUrls: ['./en-tete.css']
})
export class EnTeteComponent implements OnInit, OnDestroy {
  @Input() titre = 'Gestionnaire de Fichiers';
  @Input() afficherRetour = false;
  @Input() afficherActions = true;
  @Output() retour = new EventEmitter<void>();
  @Output() recherche = new EventEmitter<string>();

  utilisateur$!: Observable<any>;
  menuUtilisateurOuvert = false;
  modeTheme: 'light' | 'dark' = 'light';
  private themeSubscription?: Subscription;

  constructor(
    private router: Router,
    private authService: AuthentificationService,
    private themeService: ThemeService
  ) {}

  ngOnInit(): void {
    this.utilisateur$ = this.authService.utilisateurActuel$;
    this.themeSubscription = this.themeService.modeTheme$.subscribe(theme => {
      this.modeTheme = theme;
    });
  }

  ngOnDestroy(): void {
    if (this.themeSubscription) {
      this.themeSubscription.unsubscribe();
    }
  }

  onRetour(): void {
    this.retour.emit();
  }

  onRecherche(terme: string): void {
    this.recherche.emit(terme);
  }

  toggleMenuUtilisateur(): void {
    this.menuUtilisateurOuvert = !this.menuUtilisateurOuvert;
  }

  allerVersProfil(): void {
    this.router.navigate(['/profil']);
    this.menuUtilisateurOuvert = false;
  }

  allerVersTableauBord(): void {
    this.router.navigate(['/tableau-bord']);
    this.menuUtilisateurOuvert = false;
  }

  allerVersAdmin(): void {
    this.router.navigate(['/admin']);
    this.menuUtilisateurOuvert = false;
  }

  seDeconnecter(): void {
    this.authService.seDeconnecter();
    this.router.navigate(['/connexion']);
    this.menuUtilisateurOuvert = false;
  }

  toggleTheme(): void {
    this.themeService.basculerTheme();
  }
}