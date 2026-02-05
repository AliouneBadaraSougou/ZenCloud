import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-barre-progression',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './barre-progression.component.html',
  styleUrls: ['./barre-progression.component.css']
})
export class BarreProgressionComponent {
  @Input() valeur = 0; // 0-100
  @Input() maximum = 100;
  @Input() afficherPourcentage = true;
  @Input() afficherValeurs = false;
  @Input() couleur: 'primary' | 'success' | 'warning' | 'danger' | 'info' = 'primary';
  @Input() taille: 'small' | 'medium' | 'large' = 'medium';
  @Input() anime = false;
  @Input() texte = '';
  @Input() unite = '';

  @Output() terminee = new EventEmitter<void>();

  get pourcentage(): number {
    return Math.min(100, Math.max(0, (this.valeur / this.maximum) * 100));
  }

  get pourcentageArrondi(): number {
    return Math.round(this.pourcentage);
  }

  get estTerminee(): boolean {
    return this.pourcentage >= 100;
  }

  ngOnChanges(): void {
    if (this.estTerminee) {
      setTimeout(() => {
        this.terminee.emit();
      }, 100);
    }
  }

  obtenirClasseCouleur(): string {
    return `barre-${this.couleur}`;
  }

  obtenirClasseTaille(): string {
    return `barre-${this.taille}`;
  }

  obtenirTexteAffichage(): string {
    if (this.texte) {
      return this.texte;
    }

    if (this.afficherValeurs) {
      return `${this.valeur}${this.unite} / ${this.maximum}${this.unite}`;
    }

    if (this.afficherPourcentage) {
      return `${this.pourcentageArrondi}%`;
    }

    return '';
  }
}