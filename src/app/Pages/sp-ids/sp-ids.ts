import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Injectable } from '@angular/core';
import { ZardSwitchComponent } from '../../shared/components/switch';
import { AppDrawerComponent } from '../../shared/components/app-drawer-sidebar/sidebar-menu.component';


import { ZardButtonComponent } from '../../shared/components/button';
import { ZardInputDirective } from '../../shared/components/input';
import { LoaderComponent } from '../../shared/components/ui/loader/loader';
import { ZardAlertComponent } from '../../shared/components/alert/alert.component';
import { ApiService } from '../../../services/api';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideSearch, lucideMap, lucideList, lucideSearchAlert } from '@ng-icons/lucide';

import * as L from 'leaflet';
import { SpStateService } from '../../services/sp-state';

@Component({
  selector: 'app-sp-ids',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ZardButtonComponent,
    AppDrawerComponent,
    ZardInputDirective,
    NgIcon,
    LoaderComponent,
    // ZardSwitchComponent,

    ZardAlertComponent
  ],
  templateUrl: './sp-ids.html',
  styleUrl: './sp-ids.css',
  viewProviders: [provideIcons({ lucideSearch, lucideMap, lucideList, lucideSearchAlert })]
})
export class SpIds implements OnInit {


  private apiService = inject(ApiService);
  private cdr = inject(ChangeDetectorRef);
  private router = inject(Router);
  private spState = inject(SpStateService);

  map!: L.Map;
  activeTab: 'batches' | 'sp-records' = 'sp-records';

  latitude: number | null = null;
  longitude: number | null = null;
  radius: number | null = null;
  availabilityResponse: any = null;

  visibleIdsCount = 59;
  loading = false;
  errorMessage = '';
  successMessage = '';
  infoMessage = '';
  notFound = false;
  showMap = false;
  
  showSpDrawer = false;
selectedSp: any = null;
spLoading = false;
spErrorMessage = '';

  ngOnInit(): void {

    if (this.spState.searchState) {

      const state = this.spState.searchState;

      this.latitude = state.latitude;
      this.longitude = state.longitude;
      this.radius = state.radius;
      this.cdr.detectChanges();

      this.availabilityResponse = state.availabilityResponse;
      this.visibleIdsCount = state.visibleIdsCount;
      this.showMap = state.showMap;

      if (this.showMap && this.availabilityResponse) {
        setTimeout(() => this.initializeMap(), 100);
      }
    }
  }

  switchTab(tab: 'batches' | 'sp-records'): void {
    if (tab === 'batches') {
      this.router.navigate(['/batches']);
    }
  }
  openSpDetails(spId: number): void {

  this.showSpDrawer = true;
  this.spLoading = true;
  this.cdr.detectChanges();
  this.selectedSp = null;
  this.spErrorMessage = '';

  this.apiService.getSpDetails(spId).subscribe({
    next: (response) => {

      this.selectedSp =
        response?.data ??
        response?.result ??
        response;

      this.spLoading = false;
      this.cdr.detectChanges();
    },

    error: (error) => {

      this.spErrorMessage =
        error.error?.message ||
        'Unable to load SP details';

      this.spLoading = false;
      this.cdr.detectChanges();
    }
  });

}
closeSpDrawer(): void {
  this.showSpDrawer = false;
  this.selectedSp = null;
  this.spErrorMessage = '';
}
  searchAvailability(): void {

    // Clear previous messages/results
    this.errorMessage = '';
    this.notFound = false;
    this.successMessage = '';
    this.infoMessage = '';

    this.availabilityResponse = null;
    this.visibleIdsCount = 59;

    if (
      this.latitude == null ||
      this.longitude == null ||
      this.radius == null
    ) {
      this.errorMessage = 'Please enter latitude, longitude and valid radius';
      setTimeout(() => this.errorMessage = '', 3000);
      return;
    }

    this.loading = true;

    this.apiService
      .spAvailability({
        latitude: Number(this.latitude),
        longitude: Number(this.longitude),
        radius: Number(this.radius),
      })
      .subscribe({
        next: (data) => {

          this.availabilityResponse = data?.data || data || null;

          this.notFound = !this.availabilityResponse?.ids?.length;
          // if (this.notFound) {
          //   setTimeout(() => {
          //     this.notFound = false;
          //     this.cdr.detectChanges();
          //   }, 7000);
          // }

          this.loading = false;
          this.cdr.detectChanges();

          if (this.showMap && this.availabilityResponse) {
            setTimeout(() => this.initializeMap(), 0);
          }
        },

        error: (error) => {
          this.notFound = false;

          this.errorMessage =
            error.error?.message ||
            error.message ||
            'Failed to fetch SP availability';

          this.loading = false;
          this.cdr.detectChanges();
        }
      });
  }

  viewSp(spId: any): void {

    const id = Number(spId);

    // if (isNaN(id) || id <= 0) {
    //   this.errorMessage = 'Invalid SP ID';
    //   setTimeout(() => this.errorMessage = '', 3000);
    //   return;
    // }

    this.spState.searchState = {
      latitude: this.latitude,
      longitude: this.longitude,
      radius: this.radius,
      availabilityResponse: this.availabilityResponse,
      visibleIdsCount: this.visibleIdsCount,
      showMap: this.showMap
    };

    this.router.navigate(['/sp', id]);
  }

  showMoreIds(): void {
    this.visibleIdsCount = this.availabilityResponse?.ids?.length || 0;
  }

  showLessIds(): void {
    this.visibleIdsCount = 59;
  }

  initializeMap(): void {
    

    if (this.map) {
      this.map.remove();
    }

    this.map = L.map('spMap', {
      touchZoom: true,
      scrollWheelZoom: false,
      doubleClickZoom: true,
      zoomControl: true
      
    }).setView(
      [
        Number(this.latitude),
        Number(this.longitude)
      ],
      1
    );

    L.tileLayer(
      'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
    ).addTo(this.map);

    const centerIcon = L.icon({
      iconUrl: 'locat.png',
      iconSize: [35, 35]
    });

    const spIcon = L.icon({
      iconUrl: 'placeholder.png',
      iconSize: [25, 25]
    });

    const circle = L.circle(
      [
        Number(this.latitude),
        Number(this.longitude)
      ],
      {
        radius: Number(this.radius) * 1000,
        fillOpacity: 0.1
      }
    ).addTo(this.map);

    // Optional center marker
    // L.marker(
    //   [
    //     Number(this.latitude),
    //     Number(this.longitude)
    //   ],
    //   {
    //     icon: centerIcon
    //   }
    // ).addTo(this.map);

    const bounds = circle.getBounds();

    this.availabilityResponse?.records?.forEach((sp: any) => {

      const [lat, lng] = sp.sp_coordinates
        .split(',')
        .map(Number);

      L.marker(
        [lat, lng],
        { icon: spIcon }
      )
        .addTo(this.map)
      //   .bindPopup(`
      //   ${sp.sp_name}
      //   <br>
      //   SP ID: ${sp.id}
      // `)
        .on('click', () => {
    this.openSpDetails(sp.id);
}); 

      bounds.extend([lat, lng]);

    });

    this.map.fitBounds(bounds, {
      padding: [150, 150]
      // maxZoom: 10
    });

    setTimeout(() => {
      this.map.zoomIn();
    }, 0);

  }
  onMapToggle(enabled: boolean): void {

    this.showMap = enabled;

    if (enabled) {
      setTimeout(() => this.initializeMap(), 100);
    }
  }
  clearFilters(): void {

    this.clearAlerts();

    this.latitude = null;
    this.longitude = null;
    this.radius = null;

    this.availabilityResponse = null;
    this.visibleIdsCount = 59;
    this.showMap = false;

    this.spState.searchState = null;
  }
  clearAlerts(): void {
    this.errorMessage = '';
    this.successMessage = '';
    this.infoMessage = '';
    this.notFound = false;
  }
}
