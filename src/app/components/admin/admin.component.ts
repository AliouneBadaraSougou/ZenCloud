import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ThemeService } from '../../services/theme.service';
import { AuthentificationService } from '../../services/authentification.service';
import { AdminService } from '../../services/admin.service';

interface UtilisateurAdmin {
  id: string;
  nomUtilisateur: string;
  email: string;
  espaceUtilise: number;
  espaceLimite: number;
  dateInscription: Date;
  dernierAcces: Date;
  statut: 'actif' | 'suspendu' | 'inactif';
  role: 'utilisateur' | 'admin';
  authentification2FA: boolean;
}

interface StatistiquesGlobales {
  totalUtilisateurs: number;
  utilisateursActifs: number;
  espaceTotal: number;
  espaceLimiteTotal: number;
  totalFichiers: number;
  totalPartages: number;
  connexionsAujourdhui: number;
  uploadsAujourdhui: number;
}

interface LogSecurite {
  id: string;
  timestamp: Date;
  type: 'connexion' | 'echec_connexion' | 'upload' | 'partage' | 'suppression' | 'modification' | 'tentative_acces' | 'changement_autorisation';
  utilisateurId: string;
  nomUtilisateur: string;
  adresseIP: string;
  userAgent: string;
  details: string;
  niveau: 'info' | 'warning' | 'error' | 'critical';
  codeStatut?: number;
  methodeHttp?: string;
  endpoint?: string;
  donnees?: any;
}

interface FichierAdmin {
  id: string;
  nom: string;
  chemin: string;
  type: string;
  taille: number;
  proprietaire: string;
  dateCreation: Date;
  dateModification: Date;
  partages: number;
  estPublic: boolean;
}

interface ConfigurationSysteme {
  tailleFichierMax: number;
  typesAutorises: string[];
  quotaDefaut: number;
  dureeSessionMax: number;
  tentativesConnexionMax: number;
  activerInscriptions: boolean;
  activerPartagePublic: boolean;
  activerNotificationsEmail: boolean;
}

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.css']
})
export class AdminComponent implements OnInit {
  ongletActif: 'dashboard' | 'utilisateurs' | 'fichiers' | 'securite' | 'configuration' | 'logs' = 'dashboard';
  chargement = false;
  messageSucces = '';
  messageErreur = '';

  // Données
  statistiques: StatistiquesGlobales = {
    totalUtilisateurs: 0,
    utilisateursActifs: 0,
    espaceTotal: 0,
    espaceLimiteTotal: 0,
    totalFichiers: 0,
    totalPartages: 0,
    connexionsAujourdhui: 0,
    uploadsAujourdhui: 0
  };

  utilisateurs: UtilisateurAdmin[] = [];
  logsSecurite: LogSecurite[] = [];
  
  // Gestion des fichiers
  fichiers: FichierAdmin[] = [];
  filtreFichiers = {
    recherche: '',
    type: 'tous',
    proprietaire: 'tous',
    tri: 'dateDesc'
  };
  
  configuration: ConfigurationSysteme = {
    tailleFichierMax: 100 * 1024 * 1024, // 100MB
    typesAutorises: ['pdf', 'doc', 'docx', 'txt', 'jpg', 'png', 'gif'],
    quotaDefaut: 1024 * 1024 * 1024, // 1GB
    dureeSessionMax: 24 * 60 * 60 * 1000, // 24h
    tentativesConnexionMax: 5,
    activerInscriptions: true,
    activerPartagePublic: true,
    activerNotificationsEmail: true
  };

  // Formulaires
  formulaireUtilisateur: FormGroup;
  formulaireConfiguration: FormGroup;
  
  // Filtres et recherche
  rechercheUtilisateur = '';
  filtreStatut = 'tous';
  filtreLogs = 'tous';
  
  constructor(
    private router: Router,
    private themeService: ThemeService,
    private authService: AuthentificationService,
    private adminService: AdminService,
    private fb: FormBuilder
  ) {
    this.formulaireUtilisateur = this.fb.group({
      nomUtilisateur: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      espaceLimite: [1024, [Validators.required, Validators.min(1)]],
      role: ['utilisateur', Validators.required],
      statut: ['actif', Validators.required]
    });

    this.formulaireConfiguration = this.fb.group({
      tailleFichierMax: [100, [Validators.required, Validators.min(1)]],
      quotaDefaut: [1024, [Validators.required, Validators.min(1)]],
      dureeSessionMax: [24, [Validators.required, Validators.min(1)]],
      tentativesConnexionMax: [5, [Validators.required, Validators.min(1)]],
      activerInscriptions: [true],
      activerPartagePublic: [true],
      activerNotificationsEmail: [true]
    });
  }

  ngOnInit(): void {
    this.themeService.reappliquerTheme();
    this.verifierDroitsAdmin();
    this.chargerDonnees();
    this.chargerFichiers();
  }

  verifierDroitsAdmin(): void {
    // Vérifier d'abord le token administrateur personnalisé
    if (localStorage.getItem('admin_token')) {
      return; // L'utilisateur est un administrateur via le token personnalisé
    }
    
    // Sinon, vérifier l'authentification normale
    this.authService.utilisateurActuel$.subscribe(utilisateur => {
      if (!utilisateur || utilisateur.role !== 'admin') {
        this.router.navigate(['/tableau-bord']);
      }
    });
  }

  chargerDonnees(): void {
    this.chargement = true;
    Promise.all([
      this.chargerStatistiques(),
      this.chargerUtilisateurs(),
      this.chargerLogsSecurite(),
      this.chargerConfiguration()
    ]).finally(() => {
      this.chargement = false;
    });
  }

  async chargerStatistiques(): Promise<void> {
    try {
      this.statistiques = await this.adminService.obtenirStatistiques();
    } catch (erreur) {
      this.afficherErreur('Erreur lors du chargement des statistiques');
    }
  }

  async chargerUtilisateurs(): Promise<void> {
    try {
      this.utilisateurs = await this.adminService.obtenirUtilisateurs();
    } catch (erreur) {
      this.afficherErreur('Erreur lors du chargement des utilisateurs');
    }
  }

  async chargerLogsSecurite(): Promise<void> {
    try {
      this.logsSecurite = await this.adminService.obtenirLogsSecurite();
    } catch (erreur) {
      this.afficherErreur('Erreur lors du chargement des logs');
    }
  }

  async chargerConfiguration(): Promise<void> {
    try {
      const config = await this.adminService.obtenirConfiguration();
      this.configuration = config;
      this.formulaireConfiguration.patchValue({
        tailleFichierMax: config.tailleFichierMax / (1024 * 1024), // MB
        quotaDefaut: config.quotaDefaut / (1024 * 1024), // MB
        dureeSessionMax: config.dureeSessionMax / (60 * 60 * 1000), // heures
        tentativesConnexionMax: config.tentativesConnexionMax,
        activerInscriptions: config.activerInscriptions,
        activerPartagePublic: config.activerPartagePublic,
        activerNotificationsEmail: config.activerNotificationsEmail
      });
    } catch (erreur) {
      this.afficherErreur('Erreur lors du chargement de la configuration');
    }
  }

  changerOnglet(onglet: typeof this.ongletActif): void {
    this.ongletActif = onglet;
    this.effacerMessages();
  }

  // Gestion des utilisateurs
  get utilisateursFiltres(): UtilisateurAdmin[] {
    return this.utilisateurs.filter(user => {
      const correspondRecherche = user.nomUtilisateur.toLowerCase().includes(this.rechercheUtilisateur.toLowerCase()) ||
                                  user.email.toLowerCase().includes(this.rechercheUtilisateur.toLowerCase());
      const correspondStatut = this.filtreStatut === 'tous' || user.statut === this.filtreStatut;
      return correspondRecherche && correspondStatut;
    });
  }

  async modifierUtilisateur(utilisateur: UtilisateurAdmin): Promise<void> {
    try {
      await this.adminService.modifierUtilisateur(utilisateur.id, {
        espaceLimite: utilisateur.espaceLimite,
        statut: utilisateur.statut,
        role: utilisateur.role
      });
      this.afficherSucces('Utilisateur modifié avec succès');
    } catch (erreur) {
      this.afficherErreur('Erreur lors de la modification');
    }
  }

  async supprimerUtilisateur(utilisateurId: string): Promise<void> {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ?')) {
      return;
    }

    try {
      await this.adminService.supprimerUtilisateur(utilisateurId);
      this.utilisateurs = this.utilisateurs.filter(u => u.id !== utilisateurId);
      this.afficherSucces('Utilisateur supprimé avec succès');
    } catch (erreur) {
      this.afficherErreur('Erreur lors de la suppression');
    }
  }

  async reinitialiserMotDePasse(utilisateurId: string): Promise<void> {
    try {
      await this.adminService.reinitialiserMotDePasse(utilisateurId);
      this.afficherSucces('Email de réinitialisation envoyé');
    } catch (erreur) {
      this.afficherErreur('Erreur lors de la réinitialisation');
    }
  }

  // Configuration système
  async sauvegarderConfiguration(): Promise<void> {
    if (this.formulaireConfiguration.invalid) {
      this.afficherErreur('Veuillez corriger les erreurs du formulaire');
      return;
    }

    const formData = this.formulaireConfiguration.value;
    const configMiseAJour: ConfigurationSysteme = {
      tailleFichierMax: formData.tailleFichierMax * 1024 * 1024, // MB vers bytes
      typesAutorises: this.configuration.typesAutorises,
      quotaDefaut: formData.quotaDefaut * 1024 * 1024, // MB vers bytes
      dureeSessionMax: formData.dureeSessionMax * 60 * 60 * 1000, // heures vers ms
      tentativesConnexionMax: formData.tentativesConnexionMax,
      activerInscriptions: formData.activerInscriptions,
      activerPartagePublic: formData.activerPartagePublic,
      activerNotificationsEmail: formData.activerNotificationsEmail
    };

    try {
      await this.adminService.mettreAJourConfiguration(configMiseAJour);
      this.configuration = configMiseAJour;
      this.afficherSucces('Configuration sauvegardée avec succès');
    } catch (erreur) {
      this.afficherErreur('Erreur lors de la sauvegarde');
    }
  }

  // Logs de sécurité
  get logsFiltres(): LogSecurite[] {
    if (this.filtreLogs === 'tous') {
      return this.logsSecurite;
    }
    return this.logsSecurite.filter(log => log.niveau === this.filtreLogs);
  }

  obtenirClasseLog(niveau: string): string {
    switch (niveau) {
      case 'error': return 'log-error';
      case 'warning': return 'log-warning';
      default: return 'log-info';
    }
  }

  // Gestion des fichiers
  async chargerFichiers(): Promise<void> {
    try {
      this.chargement = true;
      // À remplacer par un appel API réel plus tard
      this.fichiers = [
        {
          id: '1',
          nom: 'document.pdf',
          chemin: '/documents/',
          type: 'pdf',
          taille: 1024 * 1024, // 1MB
          proprietaire: 'admin@example.com',
          dateCreation: new Date(),
          dateModification: new Date(),
          partages: 5,
          estPublic: false
        },
        {
          id: '2',
          nom: 'image.jpg',
          chemin: '/images/',
          type: 'image',
          taille: 2.5 * 1024 * 1024, // 2.5MB
          proprietaire: 'user@example.com',
          dateCreation: new Date(Date.now() - 86400000), // Hier
          dateModification: new Date(),
          partages: 2,
          estPublic: true
        },
        {
          id: '3',
          nom: 'rapport.docx',
          chemin: '/documents/',
          type: 'doc',
          taille: 350 * 1024, // 350KB
          proprietaire: 'admin@example.com',
          dateCreation: new Date(Date.now() - 7 * 86400000), // Il y a 1 semaine
          dateModification: new Date(Date.now() - 2 * 86400000), // Avant-hier
          partages: 0,
          estPublic: false
        }
      ];
    } catch (erreur) {
      this.afficherErreur('Erreur lors du chargement des fichiers');
      console.error(erreur);
    } finally {
      this.chargement = false;
    }
  }

  async supprimerFichier(fichierId: string): Promise<void> {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce fichier ?')) {
      return;
    }

    try {
      this.chargement = true;
      // À remplacer par un appel API réel plus tard
      this.fichiers = this.fichiers.filter(f => f.id !== fichierId);
      this.afficherSucces('Fichier supprimé avec succès');
    } catch (erreur) {
      this.afficherErreur('Erreur lors de la suppression du fichier');
      console.error(erreur);
    } finally {
      this.chargement = false;
    }
  }

  fichiersFiltres(): FichierAdmin[] {
    return this.fichiers.filter(fichier => {
      const correspondRecherche = fichier.nom.toLowerCase().includes(this.filtreFichiers.recherche.toLowerCase()) ||
                                fichier.proprietaire.toLowerCase().includes(this.filtreFichiers.recherche.toLowerCase());
      
      const correspondType = this.filtreFichiers.type === 'tous' || 
                           (this.filtreFichiers.type === 'image' ? 
                            ['jpg', 'jpeg', 'png', 'gif'].includes(fichier.type) :
                            fichier.type === this.filtreFichiers.type);
      
      const correspondProprietaire = this.filtreFichiers.proprietaire === 'tous' || 
                                    fichier.proprietaire === this.filtreFichiers.proprietaire;
      
      return correspondRecherche && correspondType && correspondProprietaire;
    }).sort((a, b) => {
      switch (this.filtreFichiers.tri) {
        case 'nomAsc': return a.nom.localeCompare(b.nom);
        case 'nomDesc': return b.nom.localeCompare(a.nom);
        case 'tailleAsc': return a.taille - b.taille;
        case 'tailleDesc': return b.taille - a.taille;
        case 'dateAsc': return new Date(a.dateCreation).getTime() - new Date(b.dateCreation).getTime();
        case 'dateDesc':
        default:
          return new Date(b.dateCreation).getTime() - new Date(a.dateCreation).getTime();
      }
    });
  }

  telechargerFichier(fichierId: string): void {
    // Implémentation du téléchargement
    const fichier = this.fichiers.find(f => f.id === fichierId);
    if (fichier) {
      this.afficherSucces(`Téléchargement de ${fichier.nom}...`);
      // Implémenter la logique de téléchargement ici
    }
  }

  // Utilitaires
  formaterTaille(bytes: number): string {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  calculerPourcentageEspace(utilise: number, limite: number): number {
    return limite > 0 ? Math.round((utilise / limite) * 100) : 0;
  }

  retournerTableauBord(): void {
    this.router.navigate(['/']);
  }

  afficherSucces(message: string): void {
    this.messageSucces = message;
    this.messageErreur = '';
    setTimeout(() => this.messageSucces = '', 5000);
  }

  afficherErreur(message: string): void {
    this.messageErreur = message;
    this.messageSucces = '';
    setTimeout(() => this.messageErreur = '', 5000);
  }

  effacerMessages(): void {
    this.messageSucces = '';
    this.messageErreur = '';
  }
}
