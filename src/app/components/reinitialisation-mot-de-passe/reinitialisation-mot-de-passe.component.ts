import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-reinitialisation-mot-de-passe',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './reinitialisation-mot-de-passe.component.html',
  styleUrls: ['./reinitialisation-mot-de-passe.component.css']
})
export class ReinitialisationMotDePasseComponent implements OnInit {
  formulaireReinitialisation: FormGroup;
  chargement = false;
  messageErreur = '';
  messageSucces = '';
  tokenValide = true;
  token = '';

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.formulaireReinitialisation = this.formBuilder.group({
      motDePasse: ['', [Validators.required, Validators.minLength(8)]],
      confirmerMotDePasse: ['', Validators.required]
    }, { validators: this.motsDePasseIdentiques });
  }

  ngOnInit(): void {
    // Récupérer le token depuis l'URL
    this.route.queryParams.subscribe(params => {
      this.token = params['token'];
      if (!this.token) {
        this.tokenValide = false;
        this.messageErreur = 'Token de réinitialisation manquant ou invalide';
      }
    });

    // Vérifier si l'utilisateur est déjà connecté
    const userToken = localStorage.getItem('token');
    if (userToken) {
      this.router.navigate(['/tableau-bord']);
    }
  }

  motsDePasseIdentiques(group: FormGroup) {
    const motDePasse = group.get('motDePasse');
    const confirmerMotDePasse = group.get('confirmerMotDePasse');
    
    if (motDePasse && confirmerMotDePasse && motDePasse.value !== confirmerMotDePasse.value) {
      confirmerMotDePasse.setErrors({ motsDePasseNonIdentiques: true });
      return { motsDePasseNonIdentiques: true };
    }
    
    confirmerMotDePasse?.setErrors(null);
    return null;
  }

  onSubmit(): void {
    if (this.formulaireReinitialisation.valid && this.tokenValide) {
      this.chargement = true;
      this.messageErreur = '';
      
      // Simulation de réinitialisation (à remplacer par un appel API réel)
      setTimeout(() => {
        this.chargement = false;
        this.messageSucces = 'Votre mot de passe a été réinitialisé avec succès';
        
        // Rediriger vers la connexion après 2 secondes
        setTimeout(() => {
          this.router.navigate(['/connexion']);
        }, 2000);
      }, 2000);
    }
  }

  retournerConnexion(): void {
    this.router.navigate(['/connexion']);
  }

  retournerAccueil(): void {
    this.router.navigate(['/accueil']);
  }

  obtenirErreurMotDePasse(): string {
    const motDePasse = this.formulaireReinitialisation.get('motDePasse');
    if (motDePasse?.errors?.['required']) return 'Le mot de passe est requis';
    if (motDePasse?.errors?.['minlength']) return 'Le mot de passe doit contenir au moins 8 caractères';
    return '';
  }

  obtenirErreurConfirmation(): string {
    const confirmerMotDePasse = this.formulaireReinitialisation.get('confirmerMotDePasse');
    if (confirmerMotDePasse?.errors?.['required']) return 'La confirmation du mot de passe est requise';
    if (confirmerMotDePasse?.errors?.['motsDePasseNonIdentiques']) return 'Les mots de passe ne correspondent pas';
    return '';
  }

  contientMajuscule(): boolean {
    const motDePasse = this.formulaireReinitialisation.get('motDePasse')?.value;
    return motDePasse ? /[A-Z]/.test(motDePasse) : false;
  }

  contientMinuscule(): boolean {
    const motDePasse = this.formulaireReinitialisation.get('motDePasse')?.value;
    return motDePasse ? /[a-z]/.test(motDePasse) : false;
  }

  contientChiffre(): boolean {
    const motDePasse = this.formulaireReinitialisation.get('motDePasse')?.value;
    return motDePasse ? /[0-9]/.test(motDePasse) : false;
  }
}
