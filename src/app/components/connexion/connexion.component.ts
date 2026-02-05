// ========================
// src/app/composants/connexion/connexion.component.ts
// ========================
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthentificationService } from '../../services/authentification.service';

@Component({
  selector: 'app-connexion',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './connexion.component.html',
  styleUrls: ['./connexion.component.css']
})
export class ConnexionComponent implements OnInit {
  formulaireConnexion: FormGroup;
  chargement = false;
  messageErreur = '';

  constructor(
    private formBuilder: FormBuilder,
    private serviceAuth: AuthentificationService,
    private router: Router
  ) {
    this.formulaireConnexion = this.formBuilder.group({
      email: ['', [Validators.required, Validators.email]],
      motDePasse: ['', Validators.required],
      seRappelerDeMoi: [false]
    });
  }

  ngOnInit(): void {
    if (this.serviceAuth.estConnecte()) {
      this.router.navigate(['/tableau-bord']);
    }
  }

  onSubmit(): void {
    if (this.formulaireConnexion.valid) {
      this.chargement = true;
      this.messageErreur = '';
      
      this.serviceAuth.seConnecter(this.formulaireConnexion.value)
        .subscribe({
          next: (reponse) => {
            this.router.navigate(['/tableau-bord']);
          },
          error: (erreur) => {
            this.messageErreur = 'Email ou mot de passe incorrect';
            this.chargement = false;
          }
        });
    }
  }

  allerVersInscription(): void {
    this.router.navigate(['/inscription']);
  }

  allerVersMotDePasseOublie(): void {
    this.router.navigate(['/mot-de-passe-oublie']);
  }

  // Méthode temporaire pour le développement
  allerVersTableauBord(): void {
    this.router.navigate(['/tableau-bord']);
  }
}
