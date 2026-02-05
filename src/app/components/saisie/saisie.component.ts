import { Component, Input, Output, EventEmitter, OnInit, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-saisie',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './saisie.component.html',
  styleUrls: ['./saisie.component.css']
})
export class SaisieComponent implements OnInit, AfterViewInit {
  @Input() visible = false;
  @Input() titre = 'Saisie';
  @Input() message = 'Veuillez saisir une valeur :';
  @Input() valeurInitiale = '';
  @Input() placeholder = '';
  @Input() texteBoutonValider = 'Valider';
  @Input() texteBoutonAnnuler = 'Annuler';
  @Input() typeSaisie: 'text' | 'email' | 'password' | 'number' = 'text';
  @Input() obligatoire = true;
  @Input() longueurMin = 0;
  @Input() longueurMax = 255;

  @Output() valider = new EventEmitter<string>();
  @Output() annuler = new EventEmitter<void>();

  @ViewChild('champSaisie', { static: false }) champSaisie!: ElementRef<HTMLInputElement>;

  valeurSaisie = '';
  erreur = '';

  ngOnInit(): void {
    this.valeurSaisie = this.valeurInitiale;
  }

  ngAfterViewInit(): void {
    if (this.visible && this.champSaisie) {
      setTimeout(() => {
        this.champSaisie.nativeElement.focus();
        this.champSaisie.nativeElement.select();
      }, 100);
    }
  }

  onValider(): void {
    if (this.validerSaisie()) {
      this.valider.emit(this.valeurSaisie.trim());
    }
  }

  onAnnuler(): void {
    this.annuler.emit();
  }

  onClicOverlay(): void {
    this.onAnnuler();
  }

  onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      event.preventDefault();
      this.onValider();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      this.onAnnuler();
    }
  }

  onSaisieChange(): void {
    this.erreur = '';
  }

  private validerSaisie(): boolean {
    const valeur = this.valeurSaisie.trim();

    if (this.obligatoire && !valeur) {
      this.erreur = 'Ce champ est obligatoire';
      return false;
    }

    if (valeur.length < this.longueurMin) {
      this.erreur = `La valeur doit contenir au moins ${this.longueurMin} caractère(s)`;
      return false;
    }

    if (valeur.length > this.longueurMax) {
      this.erreur = `La valeur ne peut pas dépasser ${this.longueurMax} caractères`;
      return false;
    }

    if (this.typeSaisie === 'email' && valeur) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(valeur)) {
        this.erreur = 'Veuillez saisir une adresse email valide';
        return false;
      }
    }

    return true;
  }

  obtenirTypeInput(): string {
    return this.typeSaisie;
  }

  estValide(): boolean {
    const valeur = this.valeurSaisie.trim();
    
    if (this.obligatoire && !valeur) {
      return false;
    }

    if (valeur.length < this.longueurMin || valeur.length > this.longueurMax) {
      return false;
    }

    if (this.typeSaisie === 'email' && valeur) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return emailRegex.test(valeur);
    }

    return true;
  }
}