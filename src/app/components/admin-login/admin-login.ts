import { Component, OnInit, inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './admin-login.html',
  styleUrls: ['./admin-login.css']
})
export class AdminLoginComponent implements OnInit, OnDestroy {
  private router = inject(Router);
  private destroy$ = new Subject<void>();
  
  constructor() {
    console.log('AdminLoginComponent - Constructeur');
  }
  
  ngOnInit(): void {
    console.log('AdminLoginComponent - ngOnInit');
  }
  
  // Méthode pour le développement - accès direct à l'admin
  allerVersAdmin(): void {
    // Créer un token temporaire pour le développement
    localStorage.setItem('admin_token', 'dev_admin_token_' + Date.now());
    this.router.navigate(['/admin']);
  }
  
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
