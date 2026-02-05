import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface OptionsSaisie {
  titre?: string;
  message?: string;
  valeurInitiale?: string;
  placeholder?: string;
  texteBoutonValider?: string;
  texteBoutonAnnuler?: string;
  typeSaisie?: 'text' | 'email' | 'password' | 'number';
  obligatoire?: boolean;
  longueurMin?: number;
  longueurMax?: number;
}

export interface DemandeSaisie extends OptionsSaisie {
  id: string;
  resoudre: (resultat: string | null) => void;
}

@Injectable({
  providedIn: 'root'
})
export class SaisieService {
  private demandeActuelleSubject = new BehaviorSubject<DemandeSaisie | null>(null);
  public demandeActuelle$ = this.demandeActuelleSubject.asObservable();

  constructor() {}

  saisir(options: OptionsSaisie): Promise<string | null> {
    return new Promise((resolve) => {
      const demande: DemandeSaisie = {
        id: this.genererIdUnique(),
        titre: options.titre || 'Saisie',
        message: options.message,
        valeurInitiale: options.valeurInitiale || '',
        placeholder: options.placeholder || '',
        texteBoutonValider: options.texteBoutonValider || 'Valider',
        texteBoutonAnnuler: options.texteBoutonAnnuler || 'Annuler',
        typeSaisie: options.typeSaisie || 'text',
        obligatoire: options.obligatoire !== false,
        longueurMin: options.longueurMin || 0,
        longueurMax: options.longueurMax || 255,
        resoudre: resolve
      };

      this.demandeActuelleSubject.next(demande);
    });
  }

  repondre(resultat: string | null): void {
    const demandeActuelle = this.demandeActuelleSubject.value;
    if (demandeActuelle) {
      demandeActuelle.resoudre(resultat);
      this.demandeActuelleSubject.next(null);
    }
  }

  annuler(): void {
    this.repondre(null);
  }

  // Méthodes de convenance pour les cas courants
  renommerElement(nomActuel: string): Promise<string | null> {
    return this.saisir({
      titre: 'Renommer',
      message: `Nouveau nom pour "${nomActuel}" :`,
      valeurInitiale: nomActuel,
      placeholder: 'Nom du fichier/dossier',
      texteBoutonValider: 'Renommer',
      longueurMin: 1,
      longueurMax: 255
    });
  }

  creerDossier(): Promise<string | null> {
    return this.saisir({
      titre: 'Nouveau dossier',
      message: 'Nom du nouveau dossier :',
      placeholder: 'Nom du dossier',
      texteBoutonValider: 'Créer',
      longueurMin: 1,
      longueurMax: 255
    });
  }

  ajouterEmail(): Promise<string | null> {
    return this.saisir({
      titre: 'Ajouter un destinataire',
      message: 'Adresse email du destinataire :',
      placeholder: 'adresse@email.com',
      texteBoutonValider: 'Ajouter',
      typeSaisie: 'email',
      longueurMin: 1,
      longueurMax: 255
    });
  }

  definirMotDePasse(): Promise<string | null> {
    return this.saisir({
      titre: 'Mot de passe',
      message: 'Définissez un mot de passe pour protéger le partage :',
      placeholder: 'Mot de passe',
      texteBoutonValider: 'Définir',
      typeSaisie: 'password',
      longueurMin: 4,
      longueurMax: 50
    });
  }

  saisirCommentaire(): Promise<string | null> {
    return this.saisir({
      titre: 'Commentaire',
      message: 'Ajoutez un commentaire (optionnel) :',
      placeholder: 'Votre commentaire...',
      texteBoutonValider: 'Ajouter',
      obligatoire: false,
      longueurMax: 500
    });
  }

  private genererIdUnique(): string {
    return Date.now().toString(36) + Math.random().toString(36).substring(2);
  }
}