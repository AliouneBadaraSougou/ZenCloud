import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ElementFichier } from '../../modeles/fichier.model';

@Component({
  selector: 'app-previsualisation',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './previsualisation.component.html',
  styleUrls: ['./previsualisation.component.css']
})
export class PrevisualisationComponent implements OnInit {
  @Input() fichier!: ElementFichier;
  @Input() visible = false;
  @Output() fermer = new EventEmitter<void>();
  @Output() telecharger = new EventEmitter<ElementFichier>();
  @Output() partager = new EventEmitter<ElementFichier>();

  typePrevisualisation: 'image' | 'video' | 'audio' | 'pdf' | 'texte' | 'non-supporte' = 'non-supporte';
  urlSecurisee: SafeResourceUrl | null = null;
  contenuTexte = '';
  chargement = false;
  erreur = '';

  constructor(private sanitizer: DomSanitizer) {}

  ngOnInit(): void {
    if (this.fichier) {
      this.determinerTypePrevisualisation();
      this.chargerContenu();
    }
  }

  determinerTypePrevisualisation(): void {
    const typeMime = this.fichier.typeMime || '';
    const extension = this.fichier.extension?.toLowerCase() || '';

    if (typeMime.startsWith('image/')) {
      this.typePrevisualisation = 'image';
    } else if (typeMime.startsWith('video/')) {
      this.typePrevisualisation = 'video';
    } else if (typeMime.startsWith('audio/')) {
      this.typePrevisualisation = 'audio';
    } else if (typeMime.includes('pdf') || extension === 'pdf') {
      this.typePrevisualisation = 'pdf';
    } else if (
      typeMime.startsWith('text/') || 
      ['txt', 'md', 'json', 'xml', 'csv', 'js', 'ts', 'html', 'css', 'py', 'java', 'cpp', 'c'].includes(extension)
    ) {
      this.typePrevisualisation = 'texte';
    } else {
      this.typePrevisualisation = 'non-supporte';
    }
  }

  chargerContenu(): void {
    this.chargement = true;
    this.erreur = '';

    // Simulation d'URL de fichier - à remplacer par l'URL réelle de votre API
    const urlFichier = `http://localhost:3000/api/fichiers/${this.fichier.id}/contenu`;

    switch (this.typePrevisualisation) {
      case 'image':
      case 'video':
      case 'audio':
      case 'pdf':
        this.urlSecurisee = this.sanitizer.bypassSecurityTrustResourceUrl(urlFichier);
        this.chargement = false;
        break;
      
      case 'texte':
        this.chargerContenuTexte(urlFichier);
        break;
      
      default:
        this.chargement = false;
        break;
    }
  }

  chargerContenuTexte(url: string): void {
    // Simulation du chargement de contenu texte
    // En production, vous feriez un appel HTTP réel
    setTimeout(() => {
      this.contenuTexte = `// Contenu du fichier: ${this.fichier.nom}
// Type: ${this.fichier.typeMime}
// Taille: ${this.fichier.taille} octets

Ceci est une prévisualisation simulée du contenu du fichier.
En production, le contenu réel du fichier serait chargé depuis le serveur.

Exemple de contenu pour démonstration:
- Ligne 1 du fichier
- Ligne 2 du fichier  
- Ligne 3 du fichier
...`;
      this.chargement = false;
    }, 1000);
  }

  onErreurChargement(): void {
    this.erreur = 'Impossible de charger la prévisualisation';
    this.chargement = false;
  }

  fermerModal(): void {
    this.fermer.emit();
  }

  onTelecharger(): void {
    this.telecharger.emit(this.fichier);
  }

  onPartager(): void {
    this.partager.emit(this.fichier);
  }

  obtenirIconeFichier(): string {
    switch (this.typePrevisualisation) {
      case 'image': return '🖼️';
      case 'video': return '🎥';
      case 'audio': return '🎵';
      case 'pdf': return '📄';
      case 'texte': return '📝';
      default: return '📄';
    }
  }

  formaterTaille(bytes: number | undefined): string {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  obtenirNombreDeCaracteres(): number {
    return this.contenuTexte.length;
  }

  obtenirNombreDeLignes(): number {
    return this.contenuTexte.split('\n').length;
  }
}