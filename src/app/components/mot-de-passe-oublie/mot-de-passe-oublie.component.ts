import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-mot-de-passe-oublie',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './mot-de-passe-oublie.component.html',
  styleUrls: ['./mot-de-passe-oublie.component.css']
})
export class MotDePasseOublieComponent implements OnInit {
  formulaireEmail: FormGroup;
  emailEnvoye = false;
  chargement = false;
  messageErreur = '';
  messageSucces = '';

  constructor(
    private formBuilder: FormBuilder,
    private router: Router
  ) {
    this.formulaireEmail = this.formBuilder.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  ngOnInit(): void {
    // Vérifier si l'utilisateur est déjà connecté
    const token = localStorage.getItem('token');
    if (token) {
      this.router.navigate(['/tableau-bord']);
    }
  }

  onSubmit(): void {
    if (this.formulaireEmail.valid) {
      this.chargement = true;
      this.messageErreur = '';
      
      const email = this.formulaireEmail.get('email')?.value;
      
      // Simulation d'envoi d'email (à remplacer par un appel API réel)
      setTimeout(() => {
        this.chargement = false;
        this.emailEnvoye = true;
        this.messageSucces = `Un email de réinitialisation a été envoyé à ${email}`;
      }, 2000);
    }
  }

  retournerConnexion(): void {
    this.router.navigate(['/connexion']);
  }

  retournerAccueil(): void {
    this.router.navigate(['/accueil']);
  }

  renvoyerEmail(): void {
    this.emailEnvoye = false;
    this.messageSucces = '';
    this.formulaireEmail.reset();
  }
}
