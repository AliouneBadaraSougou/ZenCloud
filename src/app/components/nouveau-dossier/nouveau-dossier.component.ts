import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FichierService } from '../../services/fichier.service';

@Component({
  selector: 'app-nouveau-dossier',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './nouveau-dossier.component.html',
  styleUrls: ['./nouveau-dossier.component.css']
})
export class NouveauDossierComponent {
  formulaireDossier: FormGroup;
  chargement = false;
  messageSucces = '';
  messageErreur = '';

  constructor(
    private formBuilder: FormBuilder,
    private serviceFichier: FichierService,
    private router: Router
  ) {
    this.formulaireDossier = this.formBuilder.group({
      nomDossier: ['', [Validators.required, Validators.minLength(1), Validators.maxLength(100)]]
    });
  }

  creerDossier(): void {
    if (this.formulaireDossier.valid) {
      this.chargement = true;
      this.messageErreur = '';
      this.messageSucces = '';

      const nomDossier = this.formulaireDossier.get('nomDossier')?.value;

      this.serviceFichier.creerDossier(nomDossier)
        .subscribe({
          next: (dossier) => {
            this.messageSucces = `Dossier "${nomDossier}" créé avec succès !`;
            this.chargement = false;
            
            // Redirection après 2 secondes
            setTimeout(() => {
              this.router.navigate(['/tableau-bord']);
            }, 2000);
          },
          error: (erreur) => {
            this.messageErreur = 'Erreur lors de la création du dossier';
            this.chargement = false;
          }
        });
    }
  }

  retournerTableauBord(): void {
    this.router.navigate(['/tableau-bord']);
  }
} 