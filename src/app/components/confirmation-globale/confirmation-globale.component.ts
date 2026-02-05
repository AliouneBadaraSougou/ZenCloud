import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { ConfirmationService, DemandeConfirmation } from '../../services/confirmation.service';
import { ConfirmationComponent } from '../confirmation/confirmation.component';

@Component({
  selector: 'app-confirmation-globale',
  standalone: true,
  imports: [CommonModule, ConfirmationComponent],
  template: `
    <app-confirmation
      *ngIf="demandeActuelle"
      [visible]="!!demandeActuelle"
      [titre]="demandeActuelle.titre || 'Confirmation'"
      [message]="demandeActuelle.message"
      [texteBoutonConfirmer]="demandeActuelle.texteBoutonConfirmer || 'Confirmer'"
      [texteBoutonAnnuler]="demandeActuelle.texteBoutonAnnuler || 'Annuler'"
      [typeConfirmation]="demandeActuelle.typeConfirmation || 'info'"
      [icone]="demandeActuelle.icone || '❓'"
      (confirmer)="onConfirmer()"
      (annuler)="onAnnuler()"
    ></app-confirmation>
  `
})
export class ConfirmationGlobaleComponent implements OnInit, OnDestroy {
  demandeActuelle: DemandeConfirmation | null = null;
  private subscription: Subscription = new Subscription();

  constructor(private confirmationService: ConfirmationService) {}

  ngOnInit(): void {
    this.subscription = this.confirmationService.demandeActuelle$.subscribe(
      demande => this.demandeActuelle = demande
    );
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  onConfirmer(): void {
    this.confirmationService.repondre(true);
  }

  onAnnuler(): void {
    this.confirmationService.repondre(false);
  }
}