import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private modeThemeSubject = new BehaviorSubject<'light' | 'dark'>('light');
  public modeTheme$ = this.modeThemeSubject.asObservable();

  constructor(private router: Router) {
    this.initialiserTheme();
    this.ecouterNavigation();
  }

  private initialiserTheme(): void {
    const themeStocke = localStorage.getItem('theme') as 'light' | 'dark';
    if (themeStocke) {
      this.appliquerTheme(themeStocke);
    } else {
      // Détecter la préférence système
      const preferenceSysteme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      this.appliquerTheme(preferenceSysteme);
    }
  }

  public basculerTheme(): void {
    const nouveauTheme = this.modeThemeSubject.value === 'light' ? 'dark' : 'light';
    this.appliquerTheme(nouveauTheme);
  }

  public appliquerTheme(theme: 'light' | 'dark'): void {
    this.modeThemeSubject.next(theme);
    localStorage.setItem('theme', theme);
    this.appliquerThemeDashboard(theme);
  }

  private appliquerThemeDashboard(theme: 'light' | 'dark'): void {
    // Supprimer les anciennes classes
    document.body.classList.remove('dark-theme', 'light-theme');
    
    // Vérifier si on est sur une page du dashboard
    const isDashboardPage = this.estPageDashboard();
    
    if (isDashboardPage) {
      document.body.classList.toggle('dark-theme', theme === 'dark');
      document.body.classList.toggle('light-theme', theme === 'light');
    }
  }

  private estPageDashboard(): boolean {
    const url = window.location.pathname;
    const pagesDashboard = [
      '/tableau-bord',
      '/explorateur', 
      '/profil',
      '/nouveau-dossier',
      '/importer',
      '/recherche'
    ];
    return pagesDashboard.some(page => url.includes(page));
  }

  public obtenirThemeActuel(): 'light' | 'dark' {
    return this.modeThemeSubject.value;
  }

  // Méthode à appeler lors de la navigation pour réappliquer le thème
  public reappliquerTheme(): void {
    this.appliquerThemeDashboard(this.modeThemeSubject.value);
  }

  // Écouter les changements de navigation pour réappliquer automatiquement le thème
  private ecouterNavigation(): void {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        // Réappliquer le thème après chaque navigation
        setTimeout(() => {
          this.reappliquerTheme();
        }, 100); // Petit délai pour s'assurer que la page est chargée
      });
  }
}