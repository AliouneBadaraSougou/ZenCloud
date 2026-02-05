import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  titre?: string;
  message: string;
  dureeAffichage?: number;
  dateCreation: Date;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notificationsSubject = new BehaviorSubject<Notification[]>([]);
  public notifications$ = this.notificationsSubject.asObservable();

  private dureeParDefaut = 5000; // 5 secondes

  constructor() {}

  private ajouterNotification(notification: Omit<Notification, 'id' | 'dateCreation'>): void {
    const nouvelleNotification: Notification = {
      ...notification,
      id: this.genererIdUnique(),
      dateCreation: new Date(),
      dureeAffichage: notification.dureeAffichage || this.dureeParDefaut
    };

    const notificationsActuelles = this.notificationsSubject.value;
    this.notificationsSubject.next([...notificationsActuelles, nouvelleNotification]);

    // Auto-suppression après la durée spécifiée
    if (nouvelleNotification.dureeAffichage && nouvelleNotification.dureeAffichage > 0) {
      setTimeout(() => {
        this.supprimerNotification(nouvelleNotification.id);
      }, nouvelleNotification.dureeAffichage);
    }
  }

  success(message: string, titre?: string, dureeAffichage?: number): void {
    this.ajouterNotification({
      type: 'success',
      titre,
      message,
      dureeAffichage
    });
  }

  error(message: string, titre?: string, dureeAffichage?: number): void {
    this.ajouterNotification({
      type: 'error',
      titre,
      message,
      dureeAffichage: dureeAffichage || 8000 // Erreurs affichées plus longtemps
    });
  }

  warning(message: string, titre?: string, dureeAffichage?: number): void {
    this.ajouterNotification({
      type: 'warning',
      titre,
      message,
      dureeAffichage
    });
  }

  info(message: string, titre?: string, dureeAffichage?: number): void {
    this.ajouterNotification({
      type: 'info',
      titre,
      message,
      dureeAffichage
    });
  }

  supprimerNotification(id: string): void {
    const notificationsActuelles = this.notificationsSubject.value;
    const notificationsFiltrees = notificationsActuelles.filter(n => n.id !== id);
    this.notificationsSubject.next(notificationsFiltrees);
  }

  supprimerToutesLesNotifications(): void {
    this.notificationsSubject.next([]);
  }

  // Méthodes de convenance pour les actions courantes
  fichierTelecharge(nomFichier: string): void {
    this.success(`"${nomFichier}" a été téléchargé avec succès`, 'Téléchargement terminé');
  }

  fichierPartage(nomFichier: string): void {
    this.success(`"${nomFichier}" a été partagé avec succès`, 'Partage créé');
  }

  fichierSupprime(nomFichier: string): void {
    this.success(`"${nomFichier}" a été supprimé`, 'Suppression effectuée');
  }

  fichierRenomme(ancienNom: string, nouveauNom: string): void {
    this.success(`"${ancienNom}" a été renommé en "${nouveauNom}"`, 'Renommage effectué');
  }

  dossierCree(nomDossier: string): void {
    this.success(`Le dossier "${nomDossier}" a été créé`, 'Dossier créé');
  }

  uploadTermine(nombreFichiers: number): void {
    const message = nombreFichiers === 1 
      ? 'Le fichier a été importé avec succès'
      : `${nombreFichiers} fichiers ont été importés avec succès`;
    this.success(message, 'Import terminé');
  }

  erreurConnexion(): void {
    this.error('Impossible de se connecter au serveur', 'Erreur de connexion');
  }

  erreurPermission(): void {
    this.error('Vous n\'avez pas les permissions nécessaires pour cette action', 'Accès refusé');
  }

  erreurFichierTropGros(tailleLimite: string): void {
    this.error(`Le fichier est trop volumineux. Taille maximale autorisée: ${tailleLimite}`, 'Fichier trop gros');
  }

  erreurFormatNonSupporte(format: string): void {
    this.error(`Le format "${format}" n'est pas supporté`, 'Format non supporté');
  }

  private genererIdUnique(): string {
    return Date.now().toString(36) + Math.random().toString(36).substring(2);
  }
}