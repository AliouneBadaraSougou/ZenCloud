import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { SaisieService, DemandeSaisie } from '../../services/saisie.service';
import { SaisieComponent } from '../saisie/saisie.component';

@Component({
  selector: 'app-saisie-globale',
  standalone: true,
  imports: [CommonModule, SaisieComponent],
  template: `
    <app-saisie
      *ngIf="demandeActuelle"
      [visible]="!!demandeActuelle"
      [titre]="demandeActuelle.titre || 'Saisie'"
      [message]="demandeActuelle.message || ''"
      [valeurInitiale]="demandeActuelle.valeurInitiale || ''"
      [placeholder]="demandeActuelle.placeholder || ''"
      [texteBoutonValider]="demandeActuelle.texteBoutonValider || 'Valider'"
      [texteBoutonAnnuler]="demandeActuelle.texteBoutonAnnuler || 'Annuler'"
      [typeSaisie]="demandeActuelle.typeSaisie || 'text'"
      [obligatoire]="demandeActuelle.obligatoire !== false"
      [longueurMin]="demandeActuelle.longueurMin || 0"
      [longueurMax]="demandeActuelle.longueurMax || 255"
      (valider)="onValider($event)"
      (annuler)="onAnnuler()"
    ></app-saisie>
  `
})
export class SaisieGlobaleComponent implements OnInit, OnDestroy {
  demandeActuelle: DemandeSaisie | null = null;
  private subscription: Subscription = new Subscription();

  constructor(private saisieService: SaisieService) {}

  ngOnInit(): void {
    this.subscription = this.saisieService.demandeActuelle$.subscribe(
      demande => this.demandeActuelle = demande
    );
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  onValider(valeur: string): void {
    this.saisieService.repondre(valeur);
  }

  onAnnuler(): void {
    this.saisieService.repondre(null);
  }
}