// ========================
// src/app/services/fichier.service.ts
// ========================
import { Injectable } from '@angular/core';
import { HttpClient, HttpEventType, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject, of } from 'rxjs';
import { map, delay } from 'rxjs/operators';
import { ElementFichier, ElementFilAriane } from '../modeles/fichier.model';

@Injectable({
  providedIn: 'root'
})
export class FichierService {
  private urlApi = 'http://localhost:3000/api';
  private cheminActuelSubject = new BehaviorSubject<string>('/');
  public cheminActuel$ = this.cheminActuelSubject.asObservable();

  // Données mock pour le développement
  private fichiersMock: ElementFichier[] = [
    {
      id: '1',
      nom: 'Document.pdf',
      type: 'fichier',
      taille: 1024000,
      dateCreation: new Date('2024-01-15'),
      dateModification: new Date('2024-01-20'),
      chemin: '/Document.pdf',
      extension: 'pdf',
      typeMime: 'application/pdf'
    },
    {
      id: '2',
      nom: 'Images',
      type: 'dossier',
      dateCreation: new Date('2024-01-10'),
      dateModification: new Date('2024-01-18'),
      chemin: '/Images'
    },
    {
      id: '3',
      nom: 'photo.jpg',
      type: 'fichier',
      taille: 2048000,
      dateCreation: new Date('2024-01-12'),
      dateModification: new Date('2024-01-19'),
      chemin: '/Images/photo.jpg',
      extension: 'jpg',
      typeMime: 'image/jpeg'
    },
    {
      id: '4',
      nom: 'Projets',
      type: 'dossier',
      dateCreation: new Date('2024-01-05'),
      dateModification: new Date('2024-01-17'),
      chemin: '/Projets'
    },
    {
      id: '5',
      nom: 'rapport.docx',
      type: 'fichier',
      taille: 512000,
      dateCreation: new Date('2024-01-14'),
      dateModification: new Date('2024-01-16'),
      chemin: '/Projets/rapport.docx',
      extension: 'docx',
      typeMime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    }
  ];

  constructor(private http: HttpClient) {}

  obtenirContenuDossier(dossierId?: string): Observable<ElementFichier[]> {
    // Simulation d'un délai réseau
    return of(this.fichiersMock).pipe(delay(500));
    
    // Code original pour l'API réelle
    // let params = new HttpParams();
    // if (dossierId) {
    //   params = params.set('dossier_id', dossierId);
    // }
    // return this.http.get<ElementFichier[]>(`${this.urlApi}/explorateur`, { params });
  }

  creerDossier(nom: string, dossierParentId?: string): Observable<ElementFichier> {
    const nouveauDossier: ElementFichier = {
      id: Date.now().toString(),
      nom,
      type: 'dossier',
      dateCreation: new Date(),
      dateModification: new Date(),
      chemin: `/${nom}`
    };
    
    return of(nouveauDossier).pipe(delay(300));
  }

  uploaderFichiers(fichiers: FileList, dossierId?: string): Observable<any> {
    const donneesForm = new FormData();
    for (let i = 0; i < fichiers.length; i++) {
      donneesForm.append('fichiers', fichiers[i]);
    }
    if (dossierId) {
      donneesForm.append('dossierId', dossierId);
    }

    return this.http.post(`${this.urlApi}/fichiers/upload`, donneesForm, {
      reportProgress: true,
      observe: 'events'
    }).pipe(
      map(evenement => {
        if (evenement.type === HttpEventType.UploadProgress) {
          const progression = Math.round(100 * evenement.loaded / (evenement.total || 1));
          return { type: 'progression', progression };
        } else if (evenement.type === HttpEventType.Response) {
          return { type: 'termine', corps: evenement.body };
        }
        return evenement;
      })
    );
  }

  telechargerFichier(fichierId: string): Observable<Blob> {
    return this.http.get(`${this.urlApi}/fichiers/${fichierId}/telecharger`, { 
      responseType: 'blob' 
    });
  }

  telechargerDossier(dossierId: string): Observable<Blob> {
    return this.http.get(`${this.urlApi}/dossiers/${dossierId}/telecharger`, { 
      responseType: 'blob' 
    });
  }

  renommerElement(elementId: string, nouveauNom: string, type: 'fichier' | 'dossier'): Observable<ElementFichier> {
    const endpoint = type === 'fichier' ? 'fichiers' : 'dossiers';
    return this.http.put<ElementFichier>(`${this.urlApi}/${endpoint}/${elementId}`, { 
      nom: nouveauNom 
    });
  }

  supprimerElement(elementId: string, type: 'fichier' | 'dossier'): Observable<void> {
    const endpoint = type === 'fichier' ? 'fichiers' : 'dossiers';
    return this.http.delete<void>(`${this.urlApi}/${endpoint}/${elementId}`);
  }

  obtenirFilAriane(elementId: string): Observable<ElementFilAriane[]> {
    const filArianeMock: ElementFilAriane[] = [
      { id: 'root', nom: 'Accueil', chemin: '/' },
      { id: '1', nom: 'Images', chemin: '/Images' }
    ];
    return of(filArianeMock).pipe(delay(200));
  }

  definirCheminActuel(chemin: string): void {
    this.cheminActuelSubject.next(chemin);
  }

  obtenirCheminActuel(): string {
    return this.cheminActuelSubject.value;
  }
}