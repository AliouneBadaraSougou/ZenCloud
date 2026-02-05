import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FichierService } from '../../services/fichier.service';
import { NotificationService } from '../../services/notification.service';
import { ConfirmationService } from '../../services/confirmation.service';
import { SaisieService } from '../../services/saisie.service';
import { ChargementService } from '../../services/chargement.service';
import { ThemeService } from '../../services/theme.service';
import { ElementFichier, ElementFilAriane } from '../../modeles/fichier.model';
import { PartageComponent } from '../partage/partage.component';
import { PrevisualisationComponent } from '../previsualisation/previsualisation.component';

@Component({
  selector: 'app-explorateur',
  standalone: true,
  imports: [CommonModule, PartageComponent, PrevisualisationComponent],
  templateUrl: './explorateur.component.html',
  styleUrls: ['./explorateur.component.css']
})
export class ExplorateurComponent implements OnInit {
  fichiers: ElementFichier[] = [];
  filAriane: ElementFilAriane[] = [];
  cheminActuel = '/';
  chargement = false;
  erreur = '';
  modeAffichage: 'grille' | 'liste' = 'grille';
  triActuel: 'nom' | 'date' | 'taille' | 'type' = 'nom';
  ordreTri: 'asc' | 'desc' = 'asc';
  selectionMultiple = false;
  fichiersSelectionnes: string[] = [];
  
  // Modal de partage
  modalPartageVisible = false;
  fichierAPartager: ElementFichier | null = null;
  
  // Modal de prévisualisation
  modalPrevisualisationVisible = false;
  fichierAPrevisualiser: ElementFichier | null = null;

  constructor(
    private serviceFichier: FichierService,
    private router: Router,
    private notificationService: NotificationService,
    private confirmationService: ConfirmationService,
    private saisieService: SaisieService,
    private chargementService: ChargementService,
    private themeService: ThemeService
  ) {}

  ngOnInit(): void {
    this.chargerContenu();
    this.chargerFilAriane();
    // Réappliquer le thème pour cette page dashboard
    this.themeService.reappliquerTheme();
  }

  chargerContenu(): void {
    this.chargement = true;
    this.erreur = '';
    this.chargementService.chargementFichiers();

    this.serviceFichier.obtenirContenuDossier()
      .subscribe({
        next: (fichiers) => {
          this.fichiers = this.trierFichiers(fichiers);
          this.chargement = false;
          this.chargementService.masquer();
        },
        error: (erreur) => {
          this.erreur = 'Erreur lors du chargement';
          this.chargement = false;
          this.chargementService.masquer();
          this.notificationService.erreurConnexion();
        }
      });
  }

  chargerFilAriane(): void {
    this.serviceFichier.obtenirFilAriane('current')
      .subscribe({
        next: (filAriane) => {
          this.filAriane = filAriane;
        },
        error: (erreur) => {
          console.error('Erreur fil ariane:', erreur);
        }
      });
  }

  naviguerVers(element: ElementFichier): void {
    if (element.type === 'dossier') {
      this.cheminActuel = element.chemin;
      this.chargerContenu();
      this.chargerFilAriane();
    } else {
      this.ouvrirFichier(element);
    }
  }

  naviguerFilAriane(element: ElementFilAriane): void {
    this.cheminActuel = element.chemin;
    this.chargerContenu();
    this.chargerFilAriane();
  }

  ouvrirFichier(fichier: ElementFichier): void {
    this.fichierAPrevisualiser = fichier;
    this.modalPrevisualisationVisible = true;
  }

  // Actions CRUD
  async renommerElement(element: ElementFichier): Promise<void> {
    const nouveauNom = await this.saisieService.renommerElement(element.nom);
    if (nouveauNom && nouveauNom !== element.nom) {
      this.serviceFichier.renommerElement(element.id, nouveauNom, element.type)
        .subscribe({
          next: (elementRenomme) => {
            this.chargerContenu();
            this.notificationService.fichierRenomme(element.nom, nouveauNom);
          },
          error: (erreur) => {
            this.notificationService.error('Erreur lors du renommage');
          }
        });
    }
  }

  async supprimerElement(element: ElementFichier): Promise<void> {
    const confirmation = await this.confirmationService.confirmerSuppression(element.nom);
    if (confirmation) {
      this.serviceFichier.supprimerElement(element.id, element.type)
        .subscribe({
          next: () => {
            this.chargerContenu();
            this.notificationService.fichierSupprime(element.nom);
          },
          error: (erreur) => {
            this.notificationService.error('Erreur lors de la suppression');
          }
        });
    }
  }

  telechargerFichier(fichier: ElementFichier): void {
    // Simulation du téléchargement
    this.notificationService.info(`Téléchargement de "${fichier.nom}" en cours...`);
    
    // Simulation d'un délai de téléchargement
    setTimeout(() => {
      this.notificationService.fichierTelecharge(fichier.nom);
    }, 2000);
  }

  partagerFichier(fichier: ElementFichier): void {
    this.fichierAPartager = fichier;
    this.modalPartageVisible = true;
  }

  fermerModalPartage(): void {
    this.modalPartageVisible = false;
    this.fichierAPartager = null;
  }

  fermerModalPrevisualisation(): void {
    this.modalPrevisualisationVisible = false;
    this.fichierAPrevisualiser = null;
  }

  onPartageCreee(): void {
    // Notification déjà gérée dans le composant de partage
  }

  onTelechargerDepuisPrevisualisation(fichier: ElementFichier): void {
    this.telechargerFichier(fichier);
  }

  onPartagerDepuisPrevisualisation(fichier: ElementFichier): void {
    this.fermerModalPrevisualisation();
    this.partagerFichier(fichier);
  }

  // Gestion de l'affichage
  changerModeAffichage(mode: 'grille' | 'liste'): void {
    this.modeAffichage = mode;
  }

  changerTri(tri: 'nom' | 'date' | 'taille' | 'type'): void {
    if (this.triActuel === tri) {
      this.ordreTri = this.ordreTri === 'asc' ? 'desc' : 'asc';
    } else {
      this.triActuel = tri;
      this.ordreTri = 'asc';
    }
    this.fichiers = this.trierFichiers(this.fichiers);
  }

  trierFichiers(fichiers: ElementFichier[]): ElementFichier[] {
    return fichiers.sort((a, b) => {
      let comparaison = 0;

      switch (this.triActuel) {
        case 'nom':
          comparaison = a.nom.localeCompare(b.nom);
          break;
        case 'date':
          comparaison = new Date(a.dateModification).getTime() - new Date(b.dateModification).getTime();
          break;
        case 'taille':
          comparaison = (a.taille || 0) - (b.taille || 0);
          break;
        case 'type':
          comparaison = a.type.localeCompare(b.type);
          break;
      }

      return this.ordreTri === 'asc' ? comparaison : -comparaison;
    });
  }

  // Sélection multiple
  toggleSelectionMultiple(): void {
    this.selectionMultiple = !this.selectionMultiple;
    if (!this.selectionMultiple) {
      this.fichiersSelectionnes = [];
    }
  }

  toggleSelectionFichier(fichierId: string): void {
    const index = this.fichiersSelectionnes.indexOf(fichierId);
    if (index > -1) {
      this.fichiersSelectionnes.splice(index, 1);
    } else {
      this.fichiersSelectionnes.push(fichierId);
    }
  }

  estSelectionne(fichierId: string): boolean {
    return this.fichiersSelectionnes.includes(fichierId);
  }

  // Utilitaires
  formaterTaille(bytes: number): string {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  obtenirIconeFichier(fichier: ElementFichier): string {
    if (fichier.type === 'dossier') return '📁';
    
    const typeMime = fichier.typeMime || '';
    if (typeMime.startsWith('image/')) return '🖼️';
    if (typeMime.startsWith('video/')) return '🎥';
    if (typeMime.startsWith('audio/')) return '🎵';
    if (typeMime.includes('pdf')) return '📄';
    if (typeMime.includes('word') || typeMime.includes('document')) return '📝';
    if (typeMime.includes('excel') || typeMime.includes('spreadsheet')) return '📊';
    
    return '📄';
  }

  retournerTableauBord(): void {
    this.router.navigate(['/tableau-bord']);
  }
} 