import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthentificationService } from '../../services/authentification.service';
import { FichierService } from '../../services/fichier.service';
import { ThemeService } from '../../services/theme.service';
import { Utilisateur } from '../../modeles/utilisateur.model';
import { ElementFichier } from '../../modeles/fichier.model';

@Component({
  selector: 'app-tableau-bord',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './tableau-bord.component.html',
  styleUrls: ['./tableau-bord.component.css']
})
export class TableauBordComponent implements OnInit, OnDestroy {
  utilisateur: Utilisateur | null = null;
  fichiers: ElementFichier[] = [];
  chargement = true;
  erreur = '';
  modeTheme: 'light' | 'dark' = 'light';
  private themeSubscription?: Subscription;

  constructor(
    private serviceAuth: AuthentificationService,
    private serviceFichier: FichierService,
    private themeService: ThemeService,
    private router: Router
  ) {
    console.log('TableauBordComponent - Constructeur appelé');
  }

  ngOnInit(): void {
    console.log('TableauBordComponent - ngOnInit appelé');
    this.chargerDonnees();
    this.initialiserTheme();
    // Réappliquer le thème pour cette page dashboard
    this.themeService.reappliquerTheme();
  }

  ngOnDestroy(): void {
    if (this.themeSubscription) {
      this.themeSubscription.unsubscribe();
    }
  }

  chargerDonnees(): void {
    console.log('TableauBordComponent - Chargement des données');
    this.utilisateur = this.serviceAuth.obtenirUtilisateurActuel();
    
    // Si aucun utilisateur connecté, créer un utilisateur mock pour le développement
    if (!this.utilisateur) {
      console.log('TableauBordComponent - Aucun utilisateur connecté, création d\'un utilisateur mock');
      this.utilisateur = {
        id: 'mock-user',
        nomUtilisateur: 'Utilisateur Développement',
        email: 'user@example.com',
        espaceUtilise: 52428800, // 50 MB
        espaceLimite: 104857600, // 100 MB
        role: 'utilisateur' // Utilisateur normal par défaut
      };
    }

    console.log('TableauBordComponent - Utilisateur trouvé:', this.utilisateur);

    this.serviceFichier.obtenirContenuDossier()
      .subscribe({
        next: (fichiers) => {
          console.log('TableauBordComponent - Fichiers chargés:', fichiers);
          this.fichiers = fichiers;
          this.chargement = false;
        },
        error: (erreur) => {
          console.error('TableauBordComponent - Erreur lors du chargement:', erreur);
          this.erreur = 'Erreur lors du chargement des fichiers';
          this.chargement = false;
        }
      });
  }

  seDeconnecter(): void {
    this.serviceAuth.seDeconnecter();
  }

  allerVersAdmin(): void {
    // Promouvoir temporairement l'utilisateur en admin pour le développement
    this.serviceAuth.promouvoirEnAdminTemporaire();
    // Créer un token admin temporaire pour le développement
    localStorage.setItem('admin_token', 'dev_admin_token_' + Date.now());
    this.router.navigate(['/admin']);
  }


  // Méthodes de navigation pour les actions rapides
  allerVersExplorateur(): void {
    this.router.navigate(['/explorateur']);
  }

  allerVersNouveauDossier(): void {
    this.router.navigate(['/nouveau-dossier']);
  }

  allerVersUpload(): void {
    this.router.navigate(['/importer']);
  }

  allerVersRecherche(): void {
    this.router.navigate(['/recherche']);
  }

  allerVersProfil(): void {
    this.router.navigate(['/profil']);
  }

  calculerEspaceUtilise(): number {
    if (!this.utilisateur?.espaceUtilise) return 0;
    return this.utilisateur.espaceUtilise;
  }

  calculerEspaceLimite(): number {
    if (!this.utilisateur?.espaceLimite) return 100; // 100 MB par défaut
    return this.utilisateur.espaceLimite;
  }

  calculerPourcentageEspace(): number {
    const utilise = this.calculerEspaceUtilise();
    const limite = this.calculerEspaceLimite();
    return (utilise / limite) * 100;
  }

  formaterTaille(bytes: number): string {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  obtenirNombreFichiers(): number {
    return this.fichiers.filter(f => f.type === 'fichier').length;
  }

  obtenirNombreDossiers(): number {
    return this.fichiers.filter(f => f.type === 'dossier').length;
  }

  toggleTheme(): void {
    this.themeService.basculerTheme();
  }

  private initialiserTheme(): void {
    this.themeSubscription = this.themeService.modeTheme$.subscribe(theme => {
      this.modeTheme = theme;
    });
  }
} 