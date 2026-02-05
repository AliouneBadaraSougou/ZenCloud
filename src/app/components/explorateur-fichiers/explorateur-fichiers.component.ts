import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ElementFichier } from '../../modeles/fichier.model';
import { IconeFichierComponent } from '../icone-fichier/icone-fichier.component';

@Component({
  selector: 'app-explorateur-fichiers',
  standalone: true,
  imports: [CommonModule, IconeFichierComponent],
  templateUrl: './explorateur-fichiers.html',
  styleUrls: ['./explorateur-fichiers.css']
})
export class ExplorateurFichiersComponent {
  @Input() fichiers: ElementFichier[] = [];
  @Input() modeAffichage: 'grille' | 'liste' = 'grille';
  @Input() selectionMultiple = false;
  @Input() fichiersSelectionnes: string[] = [];
  @Input() chargement = false;
  @Input() erreur = '';

  @Output() fichierClique = new EventEmitter<ElementFichier>();
  @Output() fichierDoubleClique = new EventEmitter<ElementFichier>();
  @Output() selectionChange = new EventEmitter<string[]>();
  @Output() actionFichier = new EventEmitter<{action: string, fichier: ElementFichier}>();

  onFichierClique(fichier: ElementFichier): void {
    if (this.selectionMultiple) {
      this.toggleSelection(fichier.id);
    } else {
      this.fichierClique.emit(fichier);
    }
  }

  onFichierDoubleClique(fichier: ElementFichier): void {
    this.fichierDoubleClique.emit(fichier);
  }

  toggleSelection(fichierId: string): void {
    const index = this.fichiersSelectionnes.indexOf(fichierId);
    let nouvelleSelection: string[];
    
    if (index > -1) {
      nouvelleSelection = this.fichiersSelectionnes.filter(id => id !== fichierId);
    } else {
      nouvelleSelection = [...this.fichiersSelectionnes, fichierId];
    }
    
    this.selectionChange.emit(nouvelleSelection);
  }

  estSelectionne(fichierId: string): boolean {
    return this.fichiersSelectionnes.includes(fichierId);
  }

  onAction(action: string, fichier: ElementFichier, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    this.actionFichier.emit({ action, fichier });
  }

  obtenirIconeFichier(fichier: ElementFichier): string {
    // Cette méthode retourne maintenant le type d'icône pour le template
    if (fichier.type === 'dossier') return 'dossier';
    
    const typeMime = fichier.typeMime || '';
    if (typeMime.startsWith('image/')) return 'image';
    if (typeMime.startsWith('video/')) return 'video';
    if (typeMime.startsWith('audio/')) return 'audio';
    if (typeMime.includes('pdf')) return 'pdf';
    if (typeMime.includes('word') || typeMime.includes('document')) return 'document';
    if (typeMime.includes('excel') || typeMime.includes('spreadsheet')) return 'spreadsheet';
    if (typeMime.includes('powerpoint') || typeMime.includes('presentation')) return 'presentation';
    if (typeMime.includes('zip') || typeMime.includes('rar') || typeMime.includes('archive')) return 'archive';
    if (typeMime.includes('text/')) return 'text';
    
    return 'fichier';
  }

  formaterTaille(bytes: number): string {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  obtenirClasseFichier(fichier: ElementFichier): string {
    let classes = 'fichier-item';
    
    if (this.estSelectionne(fichier.id)) {
      classes += ' selectionne';
    }
    
    if (fichier.type === 'dossier') {
      classes += ' dossier';
    } else {
      classes += ' fichier';
    }
    
    return classes;
  }
}