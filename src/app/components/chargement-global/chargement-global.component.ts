import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { ChargementService, EtatChargement } from '../../services/chargement.service';
import { ChargementComponent } from '../chargement/chargement.component';

@Component({
  selector: 'app-chargement-global',
  standalone: true,
  imports: [CommonModule, ChargementComponent],
  template: `
    <app-chargement
      [visible]="etatChargement.actif"
      [message]="etatChargement.message"
      [taille]="etatChargement.taille"
      [type]="etatChargement.type"
      [overlay]="true"
    ></app-chargement>
  `
})
export class ChargementGlobalComponent implements OnInit, OnDestroy {
  etatChargement: EtatChargement = {
    actif: false,
    message: 'Chargement en cours...',
    taille: 'medium',
    type: 'spinner'
  };

  private subscription: Subscription = new Subscription();

  constructor(private chargementService: ChargementService) {}

  ngOnInit(): void {
    this.subscription = this.chargementService.etatChargement$.subscribe(
      etat => this.etatChargement = etat
    );
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}