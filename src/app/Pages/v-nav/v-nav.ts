import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Router } from '@angular/router';
import { NgClass } from '@angular/common';

import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { 
  lucideLayoutDashboard, 
  lucideFolder, 
  lucideUsers, 
  lucideSettings,
  lucideHelpCircle,
  lucideLogOut,
  lucideFileText,
  lucideEye
} from '@ng-icons/lucide';
import { ApiService } from '../../../../src/services/api';

@Component({
  selector: 'app-v-nav',
  standalone: true,
  imports: [NgIconComponent, RouterLink, RouterLinkActive, NgClass],
  viewProviders: [provideIcons({ 
    lucideLayoutDashboard, 
    lucideFolder, 
    lucideUsers, 
    lucideSettings,
    lucideHelpCircle,
    lucideLogOut,
    lucideFileText,
    lucideEye
  })],
  templateUrl: './v-nav.html',
  styleUrl: './v-nav.css'
})
export class VNav {


    constructor(
  private apiService: ApiService,
  public router: Router
) {}

isBatchesActive(): boolean {
  return this.router.url.startsWith('/batches') ||
         this.router.url.startsWith('/batch/');
}

isSpActive(): boolean {
  return this.router.url.startsWith('/sp-page') || this.router.url.startsWith('/sp');
}

isDocumentsActive(): boolean {
  return this.router.url.startsWith('/d-table');
}

isViewAllActive(): boolean {
  return this.router.url.startsWith('/create-page');
}

    goToLogin(): void {
    this.router.navigate(['/login-page']);
  }
}