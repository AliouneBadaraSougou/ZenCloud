import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-page-erreur',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './page-erreur.component.html',
  styleUrls: ['./page-erreur.component.css']
})
export class PageErreurComponent implements OnInit {
  codeErreur = '404';
  titreErreur = 'Page non trouvée';
  messageErreur = 'Désolé, la page que vous recherchez n\'existe pas.';
  descriptionErreur = 'La page que vous essayez d\'accéder a peut-être été supprimée, déplacée ou n\'a jamais existé.';
  
  constructor(
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    // Récupérer le code d'erreur depuis l'URL ou les paramètres
    this.route.queryParams.subscribe(params => {
      const code = params['code'] || '404';
      this.definirErreur(code);
    });
  }

  definirErreur(code: string): void {
    switch (code) {
      case '404':
        this.codeErreur = '404';
        this.titreErreur = 'Page non trouvée';
        this.messageErreur = 'Désolé, la page que vous recherchez n\'existe pas.';
        this.descriptionErreur = 'La page que vous essayez d\'accéder a peut-être été supprimée, déplacée ou n\'a jamais existé.';
        break;
      case '500':
        this.codeErreur = '500';
        this.titreErreur = 'Erreur serveur';
        this.messageErreur = 'Une erreur interne du serveur s\'est produite.';
        this.descriptionErreur = 'Nos équipes ont été notifiées et travaillent à résoudre ce problème. Veuillez réessayer plus tard.';
        break;
      case '403':
        this.codeErreur = '403';
        this.titreErreur = 'Accès refusé';
        this.messageErreur = 'Vous n\'avez pas les permissions nécessaires pour accéder à cette page.';
        this.descriptionErreur = 'Vérifiez vos droits d\'accès ou contactez un administrateur si vous pensez qu\'il s\'agit d\'une erreur.';
        break;
      case 'network':
        this.codeErreur = '🌐';
        this.titreErreur = 'Erreur de connexion';
        this.messageErreur = 'Impossible de se connecter au serveur.';
        this.descriptionErreur = 'Vérifiez votre connexion internet et réessayez. Si le problème persiste, le serveur peut être temporairement indisponible.';
        break;
      default:
        this.codeErreur = '404';
        this.titreErreur = 'Page non trouvée';
        this.messageErreur = 'Désolé, la page que vous recherchez n\'existe pas.';
        this.descriptionErreur = 'La page que vous essayez d\'accéder a peut-être été supprimée, déplacée ou n\'a jamais existé.';
    }
  }

  retournerAccueil(): void {
    this.router.navigate(['/accueil']);
  }

  retournerPrecedente(): void {
    window.history.back();
  }

  contacterSupport(): void {
    // Redirection vers une page de contact ou ouverture d'un email
    window.location.href = 'mailto:support@zenocloud.com?subject=Erreur ' + this.codeErreur;
  }

  reessayer(): void {
    // Recharger la page actuelle
    window.location.reload();
  }

  obtenirIconeErreur(): string {
    switch (this.codeErreur) {
      case '404':
        return '🔍';
      case '500':
        return '⚠️';
      case '403':
        return '🔒';
      case '🌐':
        return '📡';
      default:
        return '❌';
    }
  }
}
