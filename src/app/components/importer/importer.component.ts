import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FichierService } from '../../services/fichier.service';

@Component({
  selector: 'app-importer',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './importer.component.html',
  styleUrls: ['./importer.component.css']
})
export class ImporterComponent {
  fichiersSelectionnes: File[] = [];
  chargement = false;
  messageSucces = '';
  messageErreur = '';
  dragOver = false;
  progression = 0;

  constructor(
    private serviceFichier: FichierService,
    private router: Router
  ) {}

  // Gestion du drag & drop
  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.dragOver = true;
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.dragOver = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.dragOver = false;

    const fichiers = event.dataTransfer?.files;
    if (fichiers) {
      this.ajouterFichiers(Array.from(fichiers));
    }
  }

  // Sélection de fichiers via input
  onFileSelected(event: Event): void {
    const target = event.target as HTMLInputElement;
    if (target.files) {
      this.ajouterFichiers(Array.from(target.files));
    }
  }

  // Ajouter des fichiers à la liste
  ajouterFichiers(fichiers: File[]): void {
    const nouveauxFichiers = fichiers.filter(fichier => {
      // Vérifier si le fichier n'est pas déjà dans la liste
      return !this.fichiersSelectionnes.some(f => f.name === fichier.name && f.size === fichier.size);
    });

    this.fichiersSelectionnes.push(...nouveauxFichiers);
  }

  // Supprimer un fichier de la liste
  supprimerFichier(index: number): void {
    this.fichiersSelectionnes.splice(index, 1);
  }

  // Vider la liste
  viderListe(): void {
    this.fichiersSelectionnes = [];
  }

  // Importer les fichiers
  importerFichiers(): void {
    if (this.fichiersSelectionnes.length === 0) {
      this.messageErreur = 'Veuillez sélectionner au moins un fichier';
      return;
    }

    this.chargement = true;
    this.messageErreur = '';
    this.messageSucces = '';
    this.progression = 0;

    // Simulation de l'importation avec progression
    const totalFichiers = this.fichiersSelectionnes.length;
    let fichiersTraites = 0;

    this.fichiersSelectionnes.forEach((fichier, index) => {
      setTimeout(() => {
        // Simulation de l'upload
        this.serviceFichier.uploaderFichiers(new DataTransfer().files, undefined)
          .subscribe({
            next: (resultat) => {
              fichiersTraites++;
              this.progression = (fichiersTraites / totalFichiers) * 100;

              if (fichiersTraites === totalFichiers) {
                this.messageSucces = `${totalFichiers} fichier(s) importé(s) avec succès !`;
                this.chargement = false;
                
                // Redirection après 3 secondes
                setTimeout(() => {
                  this.router.navigate(['/tableau-bord']);
                }, 3000);
              }
            },
            error: (erreur) => {
              this.messageErreur = 'Erreur lors de l\'importation des fichiers';
              this.chargement = false;
            }
          });
      }, index * 500); // Délai entre chaque fichier
    });
  }

  // Formater la taille des fichiers
  formaterTaille(bytes: number): string {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  // Calculer la taille totale
  calculerTailleTotale(): number {
    return this.fichiersSelectionnes.reduce((total, fichier) => total + fichier.size, 0);
  }

  // Retourner au tableau de bord
  retournerTableauBord(): void {
    this.router.navigate(['/tableau-bord']);
  }
} 