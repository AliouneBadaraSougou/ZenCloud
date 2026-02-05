import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PartageService } from '../../services/partage.service';
import { ElementFichier } from '../../modeles/fichier.model';
import { PartageOptions, LienPartage, PartageUtilisateur } from '../../modeles/partage.model';

@Component({
  selector: 'app-partage',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './partage.component.html',
  styleUrls: ['./partage.component.css']
})
export class PartageComponent implements OnInit {
  @Input() fichier!: ElementFichier;
  @Input() visible = false;
  @Output() fermer = new EventEmitter<void>();
  @Output() partageCreee = new EventEmitter<void>();

  ongletActif: 'lien' | 'utilisateurs' | 'gestion' = 'lien';
  chargement = false;
  messageSucces = '';
  messageErreur = '';

  // Options de partage par lien
  optionsLien: PartageOptions = {
    fichierId: '',
    nomFichier: '',
    typePartage: 'lien',
    permissions: 'lecture'
  };

  // Options de partage avec utilisateurs
  optionsUtilisateurs: PartageOptions = {
    fichierId: '',
    nomFichier: '',
    typePartage: 'utilisateur',
    permissions: 'lecture',
    destinataires: [],
    message: ''
  };

  // Gestion des partages existants
  partageLiens: LienPartage[] = [];
  partageUtilisateurs: PartageUtilisateur[] = [];

  // Formulaires
  nouvelEmail = '';
  dateExpiration = '';
  motDePasse = '';
  utiliserMotDePasse = false;
  utiliserExpiration = false;

  constructor(private partageService: PartageService) {}

  ngOnInit(): void {
    if (this.fichier) {
      this.initialiserOptions();
      this.chargerPartagesExistants();
    }
  }

  initialiserOptions(): void {
    this.optionsLien.fichierId = this.fichier.id;
    this.optionsLien.nomFichier = this.fichier.nom;
    this.optionsUtilisateurs.fichierId = this.fichier.id;
    this.optionsUtilisateurs.nomFichier = this.fichier.nom;
  }

  chargerPartagesExistants(): void {
    this.partageService.obtenirPartagesFichier(this.fichier.id)
      .subscribe({
        next: (partages) => {
          this.partageLiens = partages.liens;
          this.partageUtilisateurs = partages.utilisateurs;
        },
        error: (erreur) => {
          this.afficherErreur('Erreur lors du chargement des partages');
        }
      });
  }

  changerOnglet(onglet: 'lien' | 'utilisateurs' | 'gestion'): void {
    this.ongletActif = onglet;
    this.effacerMessages();
  }

  // Partage par lien
  creerPartageParLien(): void {
    this.chargement = true;
    this.effacerMessages();

    // Préparer les options
    const options = { ...this.optionsLien };
    
    if (this.utiliserExpiration && this.dateExpiration) {
      options.expiration = new Date(this.dateExpiration);
    }
    
    if (this.utiliserMotDePasse && this.motDePasse) {
      options.motDePasse = this.motDePasse;
    }

    this.partageService.creerPartageParLien(options)
      .subscribe({
        next: (partage) => {
          this.partageLiens.push(partage);
          this.afficherSucces('Lien de partage créé avec succès !');
          this.reinitialiserFormulaireLien();
          this.chargement = false;
          this.partageCreee.emit();
        },
        error: (erreur) => {
          this.afficherErreur('Erreur lors de la création du lien');
          this.chargement = false;
        }
      });
  }

  // Partage avec utilisateurs
  ajouterDestinataire(): void {
    if (this.nouvelEmail && this.partageService.validerEmail(this.nouvelEmail)) {
      if (!this.optionsUtilisateurs.destinataires) {
        this.optionsUtilisateurs.destinataires = [];
      }
      
      if (!this.optionsUtilisateurs.destinataires.includes(this.nouvelEmail)) {
        this.optionsUtilisateurs.destinataires.push(this.nouvelEmail);
        this.nouvelEmail = '';
        this.effacerMessages();
      } else {
        this.afficherErreur('Cette adresse email est déjà ajoutée');
      }
    } else {
      this.afficherErreur('Veuillez saisir une adresse email valide');
    }
  }

  supprimerDestinataire(email: string): void {
    if (this.optionsUtilisateurs.destinataires) {
      this.optionsUtilisateurs.destinataires = 
        this.optionsUtilisateurs.destinataires.filter(e => e !== email);
    }
  }

  partagerAvecUtilisateurs(): void {
    if (!this.optionsUtilisateurs.destinataires || this.optionsUtilisateurs.destinataires.length === 0) {
      this.afficherErreur('Veuillez ajouter au moins un destinataire');
      return;
    }

    this.chargement = true;
    this.effacerMessages();

    const options = { ...this.optionsUtilisateurs };
    
    if (this.utiliserExpiration && this.dateExpiration) {
      options.expiration = new Date(this.dateExpiration);
    }

    this.partageService.partagerAvecUtilisateurs(options)
      .subscribe({
        next: (partages) => {
          this.partageUtilisateurs.push(...partages);
          this.afficherSucces(`Fichier partagé avec ${partages.length} utilisateur(s) !`);
          this.reinitialiserFormulaireUtilisateurs();
          this.chargement = false;
          this.partageCreee.emit();
        },
        error: (erreur) => {
          this.afficherErreur('Erreur lors du partage');
          this.chargement = false;
        }
      });
  }

  // Gestion des partages existants
  copierLien(lien: string): void {
    this.partageService.copierLien(lien)
      .then(success => {
        if (success) {
          this.afficherSucces('Lien copié dans le presse-papiers !');
        } else {
          this.afficherErreur('Impossible de copier le lien');
        }
      });
  }

  revoquerPartage(partageId: string): void {
    if (confirm('Êtes-vous sûr de vouloir révoquer ce partage ?')) {
      this.partageService.revoquerPartage(partageId)
        .subscribe({
          next: () => {
            this.partageLiens = this.partageLiens.map(p => 
              p.id === partageId ? { ...p, actif: false } : p
            );
            this.afficherSucces('Partage révoqué');
          },
          error: () => {
            this.afficherErreur('Erreur lors de la révocation');
          }
        });
    }
  }

  onChangePermissions(event: Event, partageId: string): void {
    const target = event.target as HTMLSelectElement;
    const permissions = target.value as 'lecture' | 'ecriture' | 'admin';
    this.modifierPermissions(partageId, permissions);
  }

  modifierPermissions(partageId: string, permissions: 'lecture' | 'ecriture' | 'admin'): void {
    this.partageService.modifierPermissions(partageId, permissions)
      .subscribe({
        next: (partage) => {
          this.partageLiens = this.partageLiens.map(p => 
            p.id === partageId ? partage : p
          );
          this.afficherSucces('Permissions mises à jour');
        },
        error: () => {
          this.afficherErreur('Erreur lors de la modification');
        }
      });
  }

  // Utilitaires
  obtenirIconePermission(permission: string): string {
    switch (permission) {
      case 'lecture': return '👁️';
      case 'ecriture': return '✏️';
      case 'admin': return '👑';
      default: return '👁️';
    }
  }

  obtenirLibellePermission(permission: string): string {
    switch (permission) {
      case 'lecture': return 'Lecture seule';
      case 'ecriture': return 'Lecture et écriture';
      case 'admin': return 'Administration';
      default: return 'Lecture seule';
    }
  }

  obtenirStatutCouleur(statut: string): string {
    switch (statut) {
      case 'accepte': return 'success';
      case 'en_attente': return 'warning';
      case 'refuse': return 'danger';
      default: return 'secondary';
    }
  }

  formaterDateExpiration(date: Date): string {
    return this.partageService.formaterDateExpiration(date);
  }

  obtenirDateMinimale(): string {
    return new Date().toISOString().slice(0, 16);
  }

  reinitialiserFormulaireLien(): void {
    this.optionsLien.permissions = 'lecture';
    this.dateExpiration = '';
    this.motDePasse = '';
    this.utiliserMotDePasse = false;
    this.utiliserExpiration = false;
  }

  reinitialiserFormulaireUtilisateurs(): void {
    this.optionsUtilisateurs.permissions = 'lecture';
    this.optionsUtilisateurs.destinataires = [];
    this.optionsUtilisateurs.message = '';
    this.nouvelEmail = '';
    this.dateExpiration = '';
    this.utiliserExpiration = false;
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

  fermerModal(): void {
    this.fermer.emit();
  }
}