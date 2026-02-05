import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FichierService } from '../../services/fichier.service';
import { ThemeService } from '../../services/theme.service';
import { ElementFichier } from '../../modeles/fichier.model';
import { PartageComponent } from '../partage/partage.component';

@Component({
  selector: 'app-recherche',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, PartageComponent],
  templateUrl: './recherche.component.html',
  styleUrls: ['./recherche.component.css']
})
export class RechercheComponent implements OnInit {
  formulaireRecherche: FormGroup;
  resultats: ElementFichier[] = [];
  chargement = false;
  messageErreur = '';
  rechercheEffectuee = false;
  filtresActifs = {
    type: 'tous',
    taille: 'tous',
    date: 'tous'
  };

  // Modal de partage
  modalPartageVisible = false;
  fichierAPartager: ElementFichier | null = null;

  constructor(
    private formBuilder: FormBuilder,
    private serviceFichier: FichierService,
    private router: Router,
    private themeService: ThemeService
  ) {
    this.formulaireRecherche = this.formBuilder.group({
      termeRecherche: [''],
      typeFichier: ['tous'],
      tailleFichier: ['tous'],
      dateModification: ['tous']
    });
  }

  ngOnInit(): void {
    // Réappliquer le thème pour cette page dashboard
    this.themeService.reappliquerTheme();
    
    // Écouter les changements du formulaire pour la recherche en temps réel
    this.formulaireRecherche.valueChanges.subscribe(() => {
      if (this.formulaireRecherche.get('termeRecherche')?.value) {
        this.effectuerRecherche();
      }
    });
  }

  effectuerRecherche(): void {
    const terme = this.formulaireRecherche.get('termeRecherche')?.value;
    if (!terme || terme.trim().length < 2) {
      this.resultats = [];
      this.rechercheEffectuee = false;
      return;
    }

    this.chargement = true;
    this.messageErreur = '';
    this.rechercheEffectuee = true;

    // Simulation de recherche avec délai
    setTimeout(() => {
      // Utiliser les données mock du service pour la recherche
      this.serviceFichier.obtenirContenuDossier().subscribe({
        next: (fichiers) => {
          const resultatsFiltres = this.filtrerResultats(fichiers, terme);
          this.resultats = resultatsFiltres;
          this.chargement = false;
        },
        error: (erreur) => {
          this.messageErreur = 'Erreur lors de la recherche';
          this.chargement = false;
        }
      });
    }, 500);
  }

  filtrerResultats(fichiers: ElementFichier[], terme: string): ElementFichier[] {
    const termeLower = terme.toLowerCase();
    
    return fichiers.filter(fichier => {
      // Recherche par nom
      const nomMatch = fichier.nom.toLowerCase().includes(termeLower);
      
      // Recherche par type
      const typeMatch = fichier.type.toLowerCase().includes(termeLower);
      
      // Recherche par extension (pour les fichiers)
      const extensionMatch = fichier.extension?.toLowerCase().includes(termeLower) || false;
      
      return nomMatch || typeMatch || extensionMatch;
    });
  }

  appliquerFiltres(): void {
    if (this.formulaireRecherche.get('termeRecherche')?.value) {
      this.effectuerRecherche();
    }
  }

  effacerRecherche(): void {
    this.formulaireRecherche.patchValue({
      termeRecherche: '',
      typeFichier: 'tous',
      tailleFichier: 'tous',
      dateModification: 'tous'
    });
    this.resultats = [];
    this.rechercheEffectuee = false;
    this.messageErreur = '';
  }

  ouvrirFichier(fichier: ElementFichier): void {
    console.log('Ouverture du fichier:', fichier.nom);
    
    // Simulation d'ouverture de fichier
    if (fichier.type === 'fichier') {
      // Pour les fichiers, on pourrait télécharger ou prévisualiser
      alert(`Ouverture de "${fichier.nom}" - Fonctionnalité de prévisualisation à implémenter avec le backend`);
      
      // Simulation d'ouverture après un délai
      setTimeout(() => {
        console.log(`Fichier "${fichier.nom}" ouvert avec succès`);
      }, 1000);
    } else if (fichier.type === 'dossier') {
      // Pour les dossiers, naviguer vers l'explorateur
      this.router.navigate(['/explorateur'], { 
        queryParams: { chemin: fichier.chemin } 
      });
    }
  }

  telechargerFichier(fichier: ElementFichier): void {
    console.log('Téléchargement du fichier:', fichier.nom);
    
    // Simulation de téléchargement
    if (fichier.type === 'fichier') {
      alert(`Téléchargement de "${fichier.nom}" - Fonctionnalité de téléchargement à implémenter avec le backend`);
      
      // Simulation de téléchargement après un délai
      setTimeout(() => {
        console.log(`Fichier "${fichier.nom}" téléchargé avec succès`);
      }, 1000);
    } else {
      alert('Impossible de télécharger un dossier');
    }
  }

  partagerFichier(fichier: ElementFichier): void {
    this.fichierAPartager = fichier;
    this.modalPartageVisible = true;
  }

  fermerModalPartage(): void {
    this.modalPartageVisible = false;
    this.fichierAPartager = null;
  }

  onPartageCreee(): void {
    console.log('Partage créé avec succès');
  }

  retournerTableauBord(): void {
    this.router.navigate(['/tableau-bord']);
  }

  formaterTaille(bytes: number): string {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  obtenirIconeFichier(fichier: ElementFichier): string {
    if (fichier.type === 'dossier') return '📁';
    
    const typeMime = fichier.typeMime || '';
    if (typeMime.startsWith('image/')) return '🖼️';
    if (typeMime.startsWith('video/')) return '🎥';
    if (typeMime.startsWith('audio/')) return '🎵';
    if (typeMime.includes('pdf')) return '📄';
    if (typeMime.includes('word') || typeMime.includes('document')) return '📝';
    if (typeMime.includes('excel') || typeMime.includes('spreadsheet')) return '📊';
    
    return '📄';
  }
} 