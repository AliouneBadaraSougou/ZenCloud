import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-chargement',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './chargement.component.html',
  styleUrls: ['./chargement.component.css']
})
export class ChargementComponent {
  @Input() visible = false;
  @Input() message = 'Chargement en cours...';
  @Input() taille: 'small' | 'medium' | 'large' = 'medium';
  @Input() type: 'spinner' | 'dots' | 'bars' = 'spinner';
  @Input() overlay = false;

  obtenirClasseTaille(): string {
    return `chargement-${this.taille}`;
  }

  obtenirClasseType(): string {
    return `chargement-${this.type}`;
  }
}