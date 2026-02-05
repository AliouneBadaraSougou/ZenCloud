import { Component, Input, Output, EventEmitter, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-zone-depot',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './zone-depot.component.html',
  styleUrls: ['./zone-depot.component.css']
})
export class ZoneDepotComponent {
  @Input() accepterTypes: string[] = []; // ex: ['.jpg', '.png', '.pdf']
  @Input() tailleMaxMo = 100; // Taille max en Mo
  @Input() multiple = true;
  @Input() desactive = false;
  @Input() textePersonnalise = '';

  @Output() fichiersSelectionnes = new EventEmitter<FileList>();
  @Output() erreur = new EventEmitter<string>();

  survol = false;
  glissement = false;

  @HostListener('dragover', ['$event'])
  onDragOver(event: DragEvent): void {
    if (this.desactive) return;
    
    event.preventDefault();
    event.stopPropagation();
    this.survol = true;
    this.glissement = true;
  }

  @HostListener('dragleave', ['$event'])
  onDragLeave(event: DragEvent): void {
    if (this.desactive) return;
    
    event.preventDefault();
    event.stopPropagation();
    
    // Vérifier si on quitte vraiment la zone
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const x = event.clientX;
    const y = event.clientY;
    
    if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
      this.survol = false;
      this.glissement = false;
    }
  }

  @HostListener('drop', ['$event'])
  onDrop(event: DragEvent): void {
    if (this.desactive) return;
    
    event.preventDefault();
    event.stopPropagation();
    this.survol = false;
    this.glissement = false;

    const fichiers = event.dataTransfer?.files;
    if (fichiers && fichiers.length > 0) {
      this.traiterFichiers(fichiers);
    }
  }

  onSelectionFichier(event: Event): void {
    if (this.desactive) return;
    
    const input = event.target as HTMLInputElement;
    const fichiers = input.files;
    
    if (fichiers && fichiers.length > 0) {
      this.traiterFichiers(fichiers);
    }
    
    // Reset input pour permettre la sélection du même fichier
    input.value = '';
  }

  private traiterFichiers(fichiers: FileList): void {
    const fichiersValides: File[] = [];
    const erreurs: string[] = [];

    for (let i = 0; i < fichiers.length; i++) {
      const fichier = fichiers[i];
      const validation = this.validerFichier(fichier);
      
      if (validation.valide) {
        fichiersValides.push(fichier);
      } else {
        erreurs.push(`${fichier.name}: ${validation.erreur}`);
      }
    }

    if (erreurs.length > 0) {
      this.erreur.emit(erreurs.join('\n'));
    }

    if (fichiersValides.length > 0) {
      // Créer une nouvelle FileList avec les fichiers valides
      const dt = new DataTransfer();
      fichiersValides.forEach(fichier => dt.items.add(fichier));
      this.fichiersSelectionnes.emit(dt.files);
    }
  }

  private validerFichier(fichier: File): { valide: boolean; erreur?: string } {
    // Vérifier la taille
    const tailleMo = fichier.size / (1024 * 1024);
    if (tailleMo > this.tailleMaxMo) {
      return {
        valide: false,
        erreur: `Fichier trop volumineux (${tailleMo.toFixed(1)}Mo > ${this.tailleMaxMo}Mo)`
      };
    }

    // Vérifier le type si spécifié
    if (this.accepterTypes.length > 0) {
      const extension = '.' + fichier.name.split('.').pop()?.toLowerCase();
      const typeValide = this.accepterTypes.some(type => 
        type.toLowerCase() === extension || 
        fichier.type.includes(type.replace('.', ''))
      );
      
      if (!typeValide) {
        return {
          valide: false,
          erreur: `Type de fichier non supporté (${extension})`
        };
      }
    }

    return { valide: true };
  }

  obtenirTexteAffichage(): string {
    if (this.textePersonnalise) {
      return this.textePersonnalise;
    }

    if (this.glissement) {
      return 'Relâchez pour déposer les fichiers';
    }

    let texte = 'Glissez-déposez vos fichiers ici ou cliquez pour sélectionner';
    
    if (this.accepterTypes.length > 0) {
      texte += `\nTypes acceptés: ${this.accepterTypes.join(', ')}`;
    }
    
    if (this.tailleMaxMo < 1000) {
      texte += `\nTaille max: ${this.tailleMaxMo}Mo`;
    }

    return texte;
  }

  obtenirAttributAccept(): string {
    return this.accepterTypes.join(',');
  }

  formaterTailleMax(): string {
    if (this.tailleMaxMo >= 1024) {
      return `${(this.tailleMaxMo / 1024).toFixed(1)}Go`;
    }
    return `${this.tailleMaxMo}Mo`;
  }
}