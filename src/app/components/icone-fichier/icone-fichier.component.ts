import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-icone-fichier',
  standalone: true,
  imports: [CommonModule],
  template: `
    <svg [attr.width]="taille" [attr.height]="taille" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" [class]="'icone-fichier icone-' + type">
      <!-- Dossier -->
      <path *ngIf="type === 'dossier'" d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2l5 0 2 3h9a2 2 0 0 1 2 2z"/>
      
      <!-- Fichier générique -->
      <ng-container *ngIf="type === 'fichier'">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
        <polyline points="14,2 14,8 20,8"/>
        <line x1="16" y1="13" x2="8" y2="13"/>
        <line x1="16" y1="17" x2="8" y2="17"/>
        <polyline points="10,9 9,9 8,9"/>
      </ng-container>
      
      <!-- Image -->
      <ng-container *ngIf="type === 'image'">
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
        <circle cx="8.5" cy="8.5" r="1.5"/>
        <polyline points="21,15 16,10 5,21"/>
      </ng-container>
      
      <!-- Vidéo -->
      <ng-container *ngIf="type === 'video'">
        <polygon points="23 7 16 12 23 17 23 7"/>
        <rect x="1" y="5" width="15" height="14" rx="2" ry="2"/>
      </ng-container>
      
      <!-- Audio -->
      <ng-container *ngIf="type === 'audio'">
        <path d="M9 18V5l12-2v13"/>
        <circle cx="6" cy="18" r="3"/>
        <circle cx="18" cy="16" r="3"/>
      </ng-container>
      
      <!-- PDF -->
      <ng-container *ngIf="type === 'pdf'">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
        <polyline points="14,2 14,8 20,8"/>
        <line x1="16" y1="13" x2="8" y2="13"/>
        <line x1="16" y1="17" x2="8" y2="17"/>
        <line x1="10" y1="9" x2="8" y2="9"/>
      </ng-container>
      
      <!-- Document -->
      <ng-container *ngIf="type === 'document'">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
        <polyline points="14,2 14,8 20,8"/>
        <line x1="16" y1="13" x2="8" y2="13"/>
        <line x1="16" y1="17" x2="8" y2="17"/>
        <polyline points="10,9 9,9 8,9"/>
      </ng-container>
      
      <!-- Spreadsheet -->
      <ng-container *ngIf="type === 'spreadsheet'">
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
        <line x1="9" y1="9" x2="9" y2="21"/>
        <line x1="15" y1="9" x2="15" y2="21"/>
        <line x1="3" y1="9" x2="21" y2="9"/>
        <line x1="3" y1="15" x2="21" y2="15"/>
      </ng-container>
      
      <!-- Présentation -->
      <ng-container *ngIf="type === 'presentation'">
        <rect x="2" y="3" width="20" height="14" rx="2" ry="2"/>
        <line x1="8" y1="21" x2="16" y2="21"/>
        <line x1="12" y1="17" x2="12" y2="21"/>
      </ng-container>
      
      <!-- Archive -->
      <ng-container *ngIf="type === 'archive'">
        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
        <polyline points="3.27,6.96 12,12.01 20.73,6.96"/>
        <line x1="12" y1="22.08" x2="12" y2="12"/>
      </ng-container>
      
      <!-- Texte -->
      <ng-container *ngIf="type === 'text'">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
        <polyline points="14,2 14,8 20,8"/>
        <line x1="16" y1="13" x2="8" y2="13"/>
        <line x1="16" y1="17" x2="8" y2="17"/>
        <polyline points="10,9 9,9 8,9"/>
      </ng-container>
    </svg>
  `,
  styles: [`
    .icone-fichier {
      transition: all 0.3s ease;
    }
    
    .icone-dossier {
      color: var(--accent-primary, #667eea);
    }
    
    .icone-image {
      color: #10b981;
    }
    
    .icone-video {
      color: #f59e0b;
    }
    
    .icone-audio {
      color: #8b5cf6;
    }
    
    .icone-pdf {
      color: #ef4444;
    }
    
    .icone-document {
      color: #3b82f6;
    }
    
    .icone-spreadsheet {
      color: #059669;
    }
    
    .icone-presentation {
      color: #dc2626;
    }
    
    .icone-archive {
      color: #7c3aed;
    }
    
    .icone-text {
      color: var(--text-secondary, #6b7280);
    }
    
    .icone-fichier {
      color: var(--text-secondary, #6b7280);
    }
    
    :host:hover .icone-fichier {
      transform: scale(1.1);
    }
  `]
})
export class IconeFichierComponent {
  @Input() type: string = 'fichier';
  @Input() taille: number = 24;
}