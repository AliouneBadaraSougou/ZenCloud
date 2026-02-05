import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface EtatChargement {
  actif: boolean;
  message: string;
  taille: 'small' | 'medium' | 'large';
  type: 'spinner' | 'dots' | 'bars';
}

@Injectable({
  providedIn: 'root'
})
export class ChargementService {
  private etatChargementSubject = new BehaviorSubject<EtatChargement>({
    actif: false,
    message: 'Chargement en cours...',
    taille: 'medium',
    type: 'spinner'
  });

  public etatChargement$ = this.etatChargementSubject.asObservable();

  private compteurRequetes = 0;

  constructor() {}

  afficher(
    message: string = 'Chargement en cours...',
    taille: 'small' | 'medium' | 'large' = 'medium',
    type: 'spinner' | 'dots' | 'bars' = 'spinner'
  ): void {
    this.compteurRequetes++;
    this.etatChargementSubject.next({
      actif: true,
      message,
      taille,
      type
    });
  }

  masquer(): void {
    this.compteurRequetes = Math.max(0, this.compteurRequetes - 1);
    
    if (this.compteurRequetes === 0) {
      this.etatChargementSubject.next({
        ...this.etatChargementSubject.value,
        actif: false
      });
    }
  }

  masquerTout(): void {
    this.compteurRequetes = 0;
    this.etatChargementSubject.next({
      ...this.etatChargementSubject.value,
      actif: false
    });
  }

  estActif(): boolean {
    return this.etatChargementSubject.value.actif;
  }

  // Méthodes de convenance pour les opérations courantes
  chargementFichiers(): void {
    this.afficher('Chargement des fichiers...', 'medium', 'spinner');
  }

  uploadFichiers(): void {
    this.afficher('Upload en cours...', 'medium', 'bars');
  }

  suppressionFichiers(): void {
    this.afficher('Suppression en cours...', 'medium', 'dots');
  }

  creationPartage(): void {
    this.afficher('Création du partage...', 'medium', 'spinner');
  }

  connexion(): void {
    this.afficher('Connexion en cours...', 'medium', 'spinner');
  }

  sauvegarde(): void {
    this.afficher('Sauvegarde en cours...', 'small', 'dots');
  }

  // Wrapper pour les promesses
  async avecChargement<T>(
    promesse: Promise<T>,
    message?: string,
    taille?: 'small' | 'medium' | 'large',
    type?: 'spinner' | 'dots' | 'bars'
  ): Promise<T> {
    this.afficher(message, taille, type);
    try {
      const resultat = await promesse;
      this.masquer();
      return resultat;
    } catch (erreur) {
      this.masquer();
      throw erreur;
    }
  }

  // Wrapper pour les observables
  avecChargementObservable<T>(
    callback: () => void,
    message?: string,
    taille?: 'small' | 'medium' | 'large',
    type?: 'spinner' | 'dots' | 'bars'
  ): void {
    this.afficher(message, taille, type);
    callback();
    // Note: masquer() doit être appelé manuellement dans les callbacks success/error
  }
}