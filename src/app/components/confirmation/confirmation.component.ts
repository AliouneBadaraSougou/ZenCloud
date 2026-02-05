import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirmation',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './confirmation.component.html',
  styleUrls: ['./confirmation.component.css']
})
export class ConfirmationComponent {
  @Input() visible = false;
  @Input() titre = 'Confirmation';
  @Input() message = 'Êtes-vous sûr de vouloir continuer ?';
  @Input() texteBoutonConfirmer = 'Confirmer';
  @Input() texteBoutonAnnuler = 'Annuler';
  @Input() typeConfirmation: 'danger' | 'warning' | 'info' = 'info';
  @Input() icone = '❓';

  @Output() confirmer = new EventEmitter<void>();
  @Output() annuler = new EventEmitter<void>();

  onConfirmer(): void {
    this.confirmer.emit();
  }

  onAnnuler(): void {
    this.annuler.emit();
  }

  onClicOverlay(): void {
    this.onAnnuler();
  }

  obtenirIconeParType(): string {
    if (this.icone !== '❓') {
      return this.icone;
    }

    switch (this.typeConfirmation) {
      case 'danger': return '⚠️';
      case 'warning': return '⚠️';
      case 'info': return 'ℹ️';
      default: return '❓';
    }
  }

  obtenirClasseType(): string {
    return `confirmation-${this.typeConfirmation}`;
  }
}