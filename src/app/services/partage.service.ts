import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, BehaviorSubject } from 'rxjs';
import { delay, map } from 'rxjs/operators';
import { PartageOptions, LienPartage, PartageUtilisateur, StatistiquesPartage } from '../modeles/partage.model';

@Injectable({
  providedIn: 'root'
})
export class PartageService {
  private urlApi = 'http://localhost:3000/api';
  private partagesSubject = new BehaviorSubject<LienPartage[]>([]);
  public partages$ = this.partagesSubject.asObservable();

  // Données mock pour le développement
  private partagesMock: LienPartage[] = [
    {
      id: '1',
      fichierId: '1',
      nomFichier: 'Document.pdf',
      lien: 'https://monapp.com/partage/abc123',
      permissions: 'lecture',
      dateCreation: new Date('2024-01-15'),
      dateExpiration: new Date('2024-02-15'),
      motDePasse: false,
      nombreAcces: 5,
      actif: true
    },
    {
      id: '2',
      fichierId: '3',
      nomFichier: 'photo.jpg',
      lien: 'https://monapp.com/partage/def456',
      permissions: 'lecture',
      dateCreation: new Date('2024-01-18'),
      motDePasse: true,
      nombreAcces: 12,
      actif: true
    }
  ];

  private partagesUtilisateurMock: PartageUtilisateur[] = [
    {
      id: '1',
      fichierId: '1',
      nomFichier: 'Document.pdf',
      utilisateurId: '2',
      nomUtilisateur: 'marie.dupont',
      emailUtilisateur: 'marie.dupont@email.com',
      permissions: 'ecriture',
      datePartage: new Date('2024-01-16'),
      dateExpiration: new Date('2024-03-16'),
      statut: 'accepte'
    }
  ];

  constructor(private http: HttpClient) {
    this.partagesSubject.next(this.partagesMock);
  }

  // Créer un partage par lien
  creerPartageParLien(options: PartageOptions): Observable<LienPartage> {
    const nouveauPartage: LienPartage = {
      id: Date.now().toString(),
      fichierId: options.fichierId,
      nomFichier: options.nomFichier,
      lien: `https://monapp.com/partage/${this.genererIdUnique()}`,
      permissions: options.permissions,
      dateCreation: new Date(),
      dateExpiration: options.expiration,
      motDePasse: !!options.motDePasse,
      nombreAcces: 0,
      actif: true
    };

    // Simulation d'ajout
    const partagesActuels = this.partagesSubject.value;
    this.partagesSubject.next([...partagesActuels, nouveauPartage]);

    return of(nouveauPartage).pipe(delay(500));
  }

  // Partager avec des utilisateurs spécifiques
  partagerAvecUtilisateurs(options: PartageOptions): Observable<PartageUtilisateur[]> {
    const partages: PartageUtilisateur[] = (options.destinataires || []).map(email => ({
      id: Date.now().toString() + Math.random(),
      fichierId: options.fichierId,
      nomFichier: options.nomFichier,
      utilisateurId: 'user_' + Math.random(),
      nomUtilisateur: email.split('@')[0],
      emailUtilisateur: email,
      permissions: options.permissions,
      datePartage: new Date(),
      dateExpiration: options.expiration,
      statut: 'en_attente' as const
    }));

    return of(partages).pipe(delay(800));
  }

  // Obtenir tous les partages d'un fichier
  obtenirPartagesFichier(fichierId: string): Observable<{
    liens: LienPartage[];
    utilisateurs: PartageUtilisateur[];
  }> {
    const liens = this.partagesMock.filter(p => p.fichierId === fichierId);
    const utilisateurs = this.partagesUtilisateurMock.filter(p => p.fichierId === fichierId);

    return of({ liens, utilisateurs }).pipe(delay(300));
  }

  // Obtenir tous les partages de l'utilisateur
  obtenirMesPartages(): Observable<LienPartage[]> {
    return of(this.partagesMock).pipe(delay(400));
  }

  // Révoquer un partage
  revoquerPartage(partageId: string): Observable<void> {
    const partagesActuels = this.partagesSubject.value;
    const partagesMisAJour = partagesActuels.map(p => 
      p.id === partageId ? { ...p, actif: false } : p
    );
    this.partagesSubject.next(partagesMisAJour);

    return of(void 0).pipe(delay(300));
  }

  // Modifier les permissions d'un partage
  modifierPermissions(partageId: string, permissions: 'lecture' | 'ecriture' | 'admin'): Observable<LienPartage> {
    const partagesActuels = this.partagesSubject.value;
    const partagesMisAJour = partagesActuels.map(p => 
      p.id === partageId ? { ...p, permissions } : p
    );
    this.partagesSubject.next(partagesMisAJour);

    const partageModifie = partagesMisAJour.find(p => p.id === partageId)!;
    return of(partageModifie).pipe(delay(300));
  }

  // Copier le lien dans le presse-papiers
  copierLien(lien: string): Promise<boolean> {
    if (navigator.clipboard) {
      return navigator.clipboard.writeText(lien)
        .then(() => true)
        .catch(() => false);
    } else {
      // Fallback pour les navigateurs plus anciens
      const textArea = document.createElement('textarea');
      textArea.value = lien;
      document.body.appendChild(textArea);
      textArea.select();
      const success = document.execCommand('copy');
      document.body.removeChild(textArea);
      return Promise.resolve(success);
    }
  }

  // Obtenir les statistiques de partage
  obtenirStatistiques(): Observable<StatistiquesPartage> {
    const stats: StatistiquesPartage = {
      nombrePartages: this.partagesMock.length,
      nombreAcces: this.partagesMock.reduce((total, p) => total + p.nombreAcces, 0),
      derniereActivite: new Date(),
      partageLePlusPopulaire: {
        nomFichier: 'photo.jpg',
        nombreAcces: 12
      }
    };

    return of(stats).pipe(delay(200));
  }

  // Générer un ID unique pour les liens
  private genererIdUnique(): string {
    return Math.random().toString(36).substring(2, 15) + 
           Math.random().toString(36).substring(2, 15);
  }

  // Valider une adresse email
  validerEmail(email: string): boolean {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  }

  // Formater la date d'expiration
  formaterDateExpiration(date: Date): string {
    const maintenant = new Date();
    const diffMs = date.getTime() - maintenant.getTime();
    const diffJours = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

    if (diffJours < 0) return 'Expiré';
    if (diffJours === 0) return 'Expire aujourd\'hui';
    if (diffJours === 1) return 'Expire demain';
    if (diffJours < 7) return `Expire dans ${diffJours} jours`;
    if (diffJours < 30) return `Expire dans ${Math.ceil(diffJours / 7)} semaines`;
    return `Expire dans ${Math.ceil(diffJours / 30)} mois`;
  }
}