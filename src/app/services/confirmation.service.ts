import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface OptionsConfirmation {
  titre?: string;
  message: string;
  texteBoutonConfirmer?: string;
  texteBoutonAnnuler?: string;
  typeConfirmation?: 'danger' | 'warning' | 'info';
  icone?: string;
}

export interface DemandeConfirmation extends OptionsConfirmation {
  id: string;
  resoudre: (resultat: boolean) => void;
}

@Injectable({
  providedIn: 'root'
})
export class ConfirmationService {
  private demandeActuelleSubject = new BehaviorSubject<DemandeConfirmation | null>(null);
  public demandeActuelle$ = this.demandeActuelleSubject.asObservable();

  constructor() {}

  confirmer(options: OptionsConfirmation): Promise<boolean> {
    return new Promise((resolve) => {
      const demande: DemandeConfirmation = {
        id: this.genererIdUnique(),
        titre: options.titre || 'Confirmation',
        message: options.message,
        texteBoutonConfirmer: options.texteBoutonConfirmer || 'Confirmer',
        texteBoutonAnnuler: options.texteBoutonAnnuler || 'Annuler',
        typeConfirmation: options.typeConfirmation || 'info',
        icone: options.icone,
        resoudre: resolve
      };

      this.demandeActuelleSubject.next(demande);
    });
  }

  repondre(resultat: boolean): void {
    const demandeActuelle = this.demandeActuelleSubject.value;
    if (demandeActuelle) {
      demandeActuelle.resoudre(resultat);
      this.demandeActuelleSubject.next(null);
    }
  }

  annuler(): void {
    this.repondre(false);
  }

  // Méthodes de convenance pour les cas courants
  confirmerSuppression(nomElement: string): Promise<boolean> {
    return this.confirmer({
      titre: 'Confirmer la suppression',
      message: `Êtes-vous sûr de vouloir supprimer "${nomElement}" ? Cette action est irréversible.`,
      texteBoutonConfirmer: 'Supprimer',
      texteBoutonAnnuler: 'Annuler',
      typeConfirmation: 'danger',
      icone: '🗑️'
    });
  }

  confirmerSuppressionMultiple(nombreElements: number): Promise<boolean> {
    return this.confirmer({
      titre: 'Confirmer la suppression',
      message: `Êtes-vous sûr de vouloir supprimer ${nombreElements} élément(s) ? Cette action est irréversible.`,
      texteBoutonConfirmer: 'Supprimer tout',
      texteBoutonAnnuler: 'Annuler',
      typeConfirmation: 'danger',
      icone: '🗑️'
    });
  }

  confirmerDeconnexion(): Promise<boolean> {
    return this.confirmer({
      titre: 'Confirmer la déconnexion',
      message: 'Êtes-vous sûr de vouloir vous déconnecter ?',
      texteBoutonConfirmer: 'Se déconnecter',
      texteBoutonAnnuler: 'Rester connecté',
      typeConfirmation: 'warning',
      icone: '🚪'
    });
  }

  confirmerNavigationAvecModifications(): Promise<boolean> {
    return this.confirmer({
      titre: 'Modifications non sauvegardées',
      message: 'Vous avez des modifications non sauvegardées. Voulez-vous vraiment quitter cette page ?',
      texteBoutonConfirmer: 'Quitter sans sauvegarder',
      texteBoutonAnnuler: 'Rester sur la page',
      typeConfirmation: 'warning',
      icone: '⚠️'
    });
  }

  confirmerRemplacement(nomFichier: string): Promise<boolean> {
    return this.confirmer({
      titre: 'Fichier existant',
      message: `Un fichier nommé "${nomFichier}" existe déjà. Voulez-vous le remplacer ?`,
      texteBoutonConfirmer: 'Remplacer',
      texteBoutonAnnuler: 'Annuler',
      typeConfirmation: 'warning',
      icone: '📄'
    });
  }

  confirmerPartagePublic(): Promise<boolean> {
    return this.confirmer({
      titre: 'Partage public',
      message: 'Ce fichier sera accessible à toute personne ayant le lien. Voulez-vous continuer ?',
      texteBoutonConfirmer: 'Partager publiquement',
      texteBoutonAnnuler: 'Annuler',
      typeConfirmation: 'warning',
      icone: '🌐'
    });
  }

  private genererIdUnique(): string {
    return Date.now().toString(36) + Math.random().toString(36).substring(2);
  }
}