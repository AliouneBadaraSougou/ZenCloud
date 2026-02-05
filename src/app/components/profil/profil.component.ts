import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthentificationService } from '../../services/authentification.service';
import { ThemeService } from '../../services/theme.service';
import { Utilisateur } from '../../modeles/utilisateur.model';

@Component({
  selector: 'app-profil',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './profil.component.html',
  styleUrls: ['./profil.component.css']
})
export class ProfilComponent implements OnInit {
  utilisateur: Utilisateur | null = null;
  formulaireProfil: FormGroup;
  formulaireMotDePasse: FormGroup;
  formulaireNotifications: FormGroup;
  chargement = false;
  messageSucces = '';
  messageErreur = '';
  ongletActif: 'profil' | 'securite' | 'notifications' = 'profil';

  constructor(
    private formBuilder: FormBuilder,
    private serviceAuth: AuthentificationService,
    private router: Router,
    private themeService: ThemeService
  ) {
    this.formulaireProfil = this.formBuilder.group({
      nomUtilisateur: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      telephone: ['', [Validators.pattern(/^[\+]?[0-9\s\-\(\)]{10,}$/)]]
    });

    this.formulaireMotDePasse = this.formBuilder.group({
      motDePasseActuel: ['', Validators.required],
      nouveauMotDePasse: ['', [Validators.required, Validators.minLength(6)]],
      confirmerNouveauMotDePasse: ['', Validators.required]
    }, { validators: this.motsDePasseIdentiques });

    this.formulaireNotifications = this.formBuilder.group({
      notificationsEmail: [true],
      notificationsPush: [false],
      synchronisationAuto: [true],
      nouveauxPartages: [true],
      modificationsFichiers: [true],
      espaceStockageFaible: [true],
      misesAJourSecurite: [true]
    });
  }

  ngOnInit(): void {
    this.chargerProfil();
    // Réappliquer le thème pour cette page dashboard
    this.themeService.reappliquerTheme();
  }

  chargerProfil(): void {
    this.utilisateur = this.serviceAuth.obtenirUtilisateurActuel();
    
    if (this.utilisateur) {
      this.formulaireProfil.patchValue({
        nomUtilisateur: this.utilisateur.nomUtilisateur,
        email: this.utilisateur.email,
        telephone: this.utilisateur.telephone || ''
      });

      // Charger les préférences de notification
      if (this.utilisateur.preferencesNotification) {
        this.formulaireNotifications.patchValue({
          notificationsEmail: this.utilisateur.preferencesNotification.notificationsEmail,
          notificationsPush: this.utilisateur.preferencesNotification.notificationsPush,
          synchronisationAuto: this.utilisateur.preferencesNotification.synchronisationAuto,
          nouveauxPartages: this.utilisateur.preferencesNotification.typesNotifications.nouveaux_partages,
          modificationsFichiers: this.utilisateur.preferencesNotification.typesNotifications.modifications_fichiers,
          espaceStockageFaible: this.utilisateur.preferencesNotification.typesNotifications.espace_stockage_faible,
          misesAJourSecurite: this.utilisateur.preferencesNotification.typesNotifications.mises_a_jour_securite
        });
      }
    }
  }

  motsDePasseIdentiques(group: FormGroup): {[key: string]: any} | null {
    const nouveauMotDePasse = group.get('nouveauMotDePasse');
    const confirmerNouveauMotDePasse = group.get('confirmerNouveauMotDePasse');
    
    if (nouveauMotDePasse && confirmerNouveauMotDePasse && 
        nouveauMotDePasse.value !== confirmerNouveauMotDePasse.value) {
      return { 'motsDePasseNonIdentiques': true };
    }
    return null;
  }

  changerOnglet(onglet: 'profil' | 'securite' | 'notifications'): void {
    this.ongletActif = onglet;
    this.messageSucces = '';
    this.messageErreur = '';
  }

  mettreAJourProfil(): void {
    if (this.formulaireProfil.valid) {
      this.chargement = true;
      this.messageErreur = '';
      this.messageSucces = '';

      // Simulation de mise à jour
      setTimeout(() => {
        if (this.utilisateur) {
          this.utilisateur.nomUtilisateur = this.formulaireProfil.get('nomUtilisateur')?.value;
          this.utilisateur.email = this.formulaireProfil.get('email')?.value;
          this.utilisateur.telephone = this.formulaireProfil.get('telephone')?.value;
          
          // Mettre à jour dans le localStorage
          localStorage.setItem('utilisateurActuel', JSON.stringify(this.utilisateur));
          
          this.messageSucces = 'Profil mis à jour avec succès !';
        }
        this.chargement = false;
      }, 1000);
    }
  }

  changerMotDePasse(): void {
    if (this.formulaireMotDePasse.valid) {
      this.chargement = true;
      this.messageErreur = '';
      this.messageSucces = '';

      // Simulation de changement de mot de passe
      setTimeout(() => {
        this.messageSucces = 'Mot de passe modifié avec succès !';
        this.formulaireMotDePasse.reset();
        this.chargement = false;
      }, 1000);
    }
  }

  retournerTableauBord(): void {
    this.router.navigate(['/tableau-bord']);
  }

  allerVersAdmin(): void {
    // Promouvoir temporairement l'utilisateur en admin pour le développement
    this.serviceAuth.promouvoirEnAdminTemporaire();
    // Créer un token admin temporaire pour le développement
    localStorage.setItem('admin_token', 'dev_admin_token_' + Date.now());
    this.router.navigate(['/admin']);
  }

  formaterTaille(bytes: number): string {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  calculerPourcentageEspace(): number {
    if (!this.utilisateur?.espaceUtilise || !this.utilisateur?.espaceLimite) return 0;
    return (this.utilisateur.espaceUtilise / this.utilisateur.espaceLimite) * 100;
  }

  mettreAJourNotifications(): void {
    if (this.formulaireNotifications.valid) {
      this.chargement = true;
      this.messageErreur = '';
      this.messageSucces = '';

      // Simulation de mise à jour des préférences
      setTimeout(() => {
        if (this.utilisateur) {
          this.utilisateur.preferencesNotification = {
            notificationsEmail: this.formulaireNotifications.get('notificationsEmail')?.value,
            notificationsPush: this.formulaireNotifications.get('notificationsPush')?.value,
            synchronisationAuto: this.formulaireNotifications.get('synchronisationAuto')?.value,
            typesNotifications: {
              nouveaux_partages: this.formulaireNotifications.get('nouveauxPartages')?.value,
              modifications_fichiers: this.formulaireNotifications.get('modificationsFichiers')?.value,
              espace_stockage_faible: this.formulaireNotifications.get('espaceStockageFaible')?.value,
              mises_a_jour_securite: this.formulaireNotifications.get('misesAJourSecurite')?.value
            }
          };
          
          // Mettre à jour dans le localStorage
          localStorage.setItem('utilisateurActuel', JSON.stringify(this.utilisateur));
          
          this.messageSucces = 'Préférences de notification mises à jour avec succès !';
        }
        this.chargement = false;
      }, 1000);
    }
  }

  changerPhotoProfil(): void {
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    if (fileInput) {
      fileInput.click();
    }
  }

  onPhotoSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        if (this.utilisateur) {
          this.utilisateur.photoProfil = e.target.result;
          localStorage.setItem('utilisateurActuel', JSON.stringify(this.utilisateur));
          this.messageSucces = 'Photo de profil mise à jour avec succès !';
        }
      };
      reader.readAsDataURL(file);
    }
  }
} 