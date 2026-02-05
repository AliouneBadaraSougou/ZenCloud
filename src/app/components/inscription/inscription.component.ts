import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthentificationService } from '../../services/authentification.service';

@Component({
  selector: 'app-inscription',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './inscription.component.html',
  styleUrls: ['./inscription.component.css']
})
export class InscriptionComponent implements OnInit {
  formulaireInscription: FormGroup;
  chargement = false;
  messageErreur = '';
  messageSucces = '';

  constructor(
    private formBuilder: FormBuilder,
    private serviceAuth: AuthentificationService,
    private router: Router
  ) {
    this.formulaireInscription = this.formBuilder.group({
      nomUtilisateur: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      motDePasse: ['', [Validators.required, Validators.minLength(6)]],
      confirmerMotDePasse: ['', Validators.required]
    }, { validators: this.motsDePasseIdentiques });
  }

  ngOnInit(): void {
    if (this.serviceAuth.estConnecte()) {
      this.router.navigate(['/tableau-bord']);
    }
  }

  motsDePasseIdentiques(group: FormGroup): {[key: string]: any} | null {
    const motDePasse = group.get('motDePasse');
    const confirmerMotDePasse = group.get('confirmerMotDePasse');
    
    if (motDePasse && confirmerMotDePasse && motDePasse.value !== confirmerMotDePasse.value) {
      return { 'motsDePasseNonIdentiques': true };
    }
    return null;
  }

  onSubmit(): void {
    if (this.formulaireInscription.valid) {
      this.chargement = true;
      this.messageErreur = '';
      this.messageSucces = '';
      
      this.serviceAuth.sInscrire(this.formulaireInscription.value)
        .subscribe({
          next: (reponse) => {
            this.messageSucces = 'Inscription réussie ! Redirection vers la connexion...';
            setTimeout(() => {
              this.router.navigate(['/connexion']);
            }, 2000);
          },
          error: (erreur) => {
            this.messageErreur = 'Erreur lors de l\'inscription. Veuillez réessayer.';
            this.chargement = false;
          }
        });
    }
  }

  allerVersConnexion(): void {
    this.router.navigate(['/connexion']);
  }
} 