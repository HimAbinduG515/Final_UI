import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../../services/api';
import { LoaderComponent } from '../../shared/components/ui/loader/loader';
import { ErrorBoxComponent } from '../../shared/components/ui/error-box/error-box';
import { ZardButtonComponent } from "../../shared/components/button";
import { ZardCardComponent } from '../../shared/components/card/card.component';
import { Breadc } from '../../breadc/breadc';
import { MatSidenavModule } from '@angular/material/sidenav';

import { NgIconComponent, provideIcons } from '@ng-icons/core';

import {
  lucideUser,
  lucideHash,
  lucideMapPinned,
  lucideSearchAlert,
  lucideMap
} from '@ng-icons/lucide';



@Component({
  selector: 'app-sp-details',
  standalone: true,
  imports: [
  CommonModule,
  LoaderComponent,
  ErrorBoxComponent,
  MatSidenavModule,
  // ZardCardComponent,
  ZardButtonComponent,
  // NgIconComponent,
  Breadc
],
  templateUrl: './sp-page.html',
  styleUrl: './sp-page.css',
  viewProviders: [provideIcons({
  lucideUser,
  lucideHash,
  lucideMapPinned,
  lucideSearchAlert,
  lucideMap
})]
})
export class SpDetails implements OnInit {

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private apiService = inject(ApiService);
  private cdr = inject(ChangeDetectorRef);

  spId!: number;
  spData: any = null;
  loading = false;
  errorMessage = '';
  notFound = false;

  orderedFields: { key: string; label: string }[] = [
    { key: 'id', label: 'SP ID' },
    { key: 'sp_name', label: 'SP Name' },
    { key: 'district_name', label: 'District' },
    { key: 'sp_coordinates', label: 'Coordinates' },
  ];

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.spId = Number(params['id']);
      console.log('[SpDetails] Loading SP ID:', this.spId);
      this.getSpDetails();
    });
  }

  getSpDetails(): void {
    this.loading = true;
    this.errorMessage = '';
    this.notFound = false;
    this.spData = null;

    this.apiService.getSpDetails(this.spId).subscribe({

      next: (response) => {
        console.log('[SpDetails] Raw API response:', response);

        // Try every common response envelope pattern
        const data =
          response?.data ??
          response?.result ??
          response?.sp ??
          response?.spRecord ??
          // bare object (has at least an id field)
          (response && typeof response === 'object' && !Array.isArray(response) && response.id != null
            ? response
            : null);

        console.log('[SpDetails] Extracted data:', data);

        if (data && Object.keys(data).length > 0) {
          this.spData = data;

          // If the API returned different keys, rebuild the field list automatically
          const responseKeys = Object.keys(data).filter(k => !k.startsWith('_') && k !== '__v');
          const allExpected = this.orderedFields.every(f => responseKeys.includes(f.key));

          if (!allExpected) {
            console.warn('[SpDetails] Unexpected keys – auto-building field list:', responseKeys);
            this.orderedFields = responseKeys.map(key => ({
              key,
              label: key
                .replace(/_/g, ' ')
                .replace(/([a-z])([A-Z])/g, '$1 $2')
                .replace(/\b\w/g, c => c.toUpperCase()),
            }));
          }
        } else {
          this.notFound = true;
        }

        this.loading = false;
        this.cdr.detectChanges();
      },

      error: (error) => {
        console.error('[SpDetails] Error:', error);

        if (error.status === 404) {
          this.notFound = true;
        } else {
          this.errorMessage =
            error.error?.message ||
            `Failed to load SP details (${error.status || 'network error'})`;
        }

        this.loading = false;
        this.cdr.detectChanges();
      },

    });
  }

  goBack(): void {
    this.router.navigate(['/sp-page']);
  }
}