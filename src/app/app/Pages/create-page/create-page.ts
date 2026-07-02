import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../../services/api';
import { LoaderComponent } from '../loader';
import { FormsModule } from '@angular/forms';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatButtonModule } from '@angular/material/button';

import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatNativeDateModule } from '@angular/material/core';
import { NgxMaterialTimepickerModule } from 'ngx-material-timepicker';
import { ZardButtonComponent } from '../../../shared/components/button';
import { lucideSquarePen,lucideCopy,lucideListFilter,lucideLayers,lucideActivity,lucideClockFading,lucideShieldAlert } from '@ng-icons/lucide';
import { ZardAlertComponent } from '../../../shared/components/alert/alert.component';


import { DynamicTable } from '../dynamic-table/dynamic-table';
import { NgIcon,provideIcons } from "@ng-icons/core";
import { ZardSelectComponent } from '../../../shared/components/select/select.component';

@Component({
  selector: 'app-access-records',
  standalone: true,
  imports: [
    CommonModule,

    DynamicTable,
    FormsModule,
    MatSidenavModule,
    MatButtonModule,
    MatInputModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatNativeDateModule,
    NgxMaterialTimepickerModule,
    ZardButtonComponent,
    ZardAlertComponent,
    NgIcon
],
  templateUrl: './create-page.html',
  styleUrl: './create-page.css',
  viewProviders: [provideIcons({ lucideSquarePen,lucideShieldAlert,lucideClockFading,lucideActivity, lucideCopy, lucideListFilter, lucideLayers })]
})
export class CreatePage implements OnInit {
  private apiService = inject(ApiService);
  private cdr = inject(ChangeDetectorRef);

  recordsAccess: any[] = [];
  loading = false;
  errorMessage = '';

  showEditAccessSidenav = false;
  selectedAccess: any = null;
  editExpiryDate = '';
  editExpiryTime = '';

  sortBy = '';
sortOrder: 'ASC' | 'DESC' | '' = '';

sortableColumns = [
  'id',
  'document_id',
  'type',
  'counterparty',
  'expires_at',
  'days_left',
  'access_status',
];
columnLabels: Record<string, string> = {
  id: 'S No.',
  document_id: 'Document ID',
  type: 'Type',
  counterparty: 'Counterparty',
  access_url: 'Access URL',
  expires_at: 'Expires At',
  days_left: 'Days Left',
  // access_status: 'Access Status',
  actions: 'Actions',
};
columns = [
  'id',
  'document_id',
  'type',
  'counterparty',
  'access_url',
  'expires_at',
  'days_left',
  // 'access_status',
  'actions',
];


  statusCounts = {
    total_documents: 0,
    active: 0,
    expiring_soon: 0,
    expired_cancelled: 0,
  };
  ngOnInit(): void {
    this.getStatusCounts();
    this.getRecordsAccess();
  }

  currentPage = 1;
  pageSize = 10;
  totalRecords = 0;
  totalPages = 1;

  getRecordsAccess(): void {
    this.loading = true;
    this.errorMessage = '';
    this.recordsAccess = [];

   const backendSortBy = this.getSortColumn(this.sortBy);

this.apiService
  .getDocumentRecordsAccess(
  this.currentPage,
  this.pageSize,
  this.filters,
  backendSortBy,
  this.sortOrder
)
      .subscribe({
        next: (response: any) => {
            console.log(
    this.recordsAccess.map(x => x.id)
  );

          if (response?.success === false) {
            this.recordsAccess = [];
            this.totalRecords = 0;
            this.totalPages = 1;
          } else {
            this.recordsAccess = Array.isArray(response?.data)
              ? response.data
              : response?.data?.records || [];
            const meta = response?.meta || response?.data?.pagination || {};
            this.currentPage = Number(meta.page) || this.currentPage;
            this.pageSize = Number(meta.limit) || this.pageSize;
            this.totalRecords = Number(meta.total) || this.recordsAccess.length;
            this.totalPages = Number(meta.totalPages) || Math.ceil(this.totalRecords / this.pageSize) || 1;
          }

          this.loading = false;
          this.cdr.detectChanges();
        },

        error: (error: any) => {
          console.warn('Access records not available:', error?.error?.message || error?.message);
          this.recordsAccess = [];
          this.totalRecords = 0;
          this.totalPages = 1;
          this.errorMessage = '';
          this.loading = false;
          this.cdr.detectChanges();
        }
      });
  }
  getSortColumn(column: string): string {
  const sortMap: any = {
      id: 'id',
    counterparty: 'counterpartyName',
    expires_at: 'expiresAt',
    days_left: 'expiresAt',
    access_status: 'accessStatus',
    document_id: 'documentId',
    type: 'type',
  };

  return sortMap[column] || column;
}

filters = {
  documentId: '',
  type: '',
  counterpartyName: '',
  counterpartyEmail: '',
  accessStatus: '',
  expiresAtFrom: '',
  expiresAtTo: '',
  createdAtFrom: '',
  createdAtTo: '',
};

showFilters = false;

applyFilters(): void {
  this.currentPage = 1;
  this.getRecordsAccess();
}

clearFilters(): void {
  this.filters = {
    documentId: '',
    type: '',
    counterpartyName: '',
    counterpartyEmail: '',
    accessStatus: '',
    expiresAtFrom: '',
    expiresAtTo: '',
    createdAtFrom: '',
    createdAtTo: '',
  };

  this.currentPage = 1;
  this.getRecordsAccess();
}
  getStatusCounts(): void {
    this.apiService.getDocumentAccessStatusCounts().subscribe({
      next: (res: any) => {
        // console.log('STATUS RESPONSE:', res);

        const data = res?.data || {};

        this.statusCounts = {
          total_documents: Number(data.totaldocument) || 0,
          active: Number(data.active) || 0,
          expiring_soon: Number(data.expiringsoon) || 0,
          expired_cancelled: Number(data.expired_cancelled) || 0,
        };

        this.cdr.detectChanges();
      },

      error: (err: any) => {
        console.error('Status counts error:', err);
      },
    });
  }
  revokeAccess(item: any): void {
  const confirmed = confirm(
    `Revoke access for ${item.counterparty_name}?`
  );

  if (!confirmed) return;

  this.apiService.revokeDocumentAccess(item.id).subscribe({
    next: () => {

      item.access_status = 'No Access';

      alert('Access revoked successfully');

      this.getStatusCounts();
    },

    error: (err: any) => {
      console.error(err);
      alert(err?.error?.message || 'Failed to revoke access');
    },
  });
}
  onPageChange(event: any): void {
    this.currentPage = typeof event === 'number' ? event : event?.page || 1;
    this.getRecordsAccess();
  }

  onSortChange(event: any): void {
  this.sortBy = event.sortBy;
  this.sortOrder = event.sortOrder;
  this.currentPage = 1;
  this.getRecordsAccess();
}

  onPageSizeChange(size: number): void {
    this.pageSize = size;
    this.currentPage = 1;
    this.getRecordsAccess();
  }
  openEditAccess(item: any): void {
    this.selectedAccess = item;

    this.editExpiryDate = item.expires_at
      ? new Date(item.expires_at).toISOString().split('T')[0]
      : '';

    this.editExpiryTime = item.expires_at
      ? new Date(item.expires_at).toTimeString().slice(0, 5)
      : '';

    this.showEditAccessSidenav = true;
  }

  closeEditAccess(): void {
    this.showEditAccessSidenav = false;
    this.selectedAccess = null;
    this.editExpiryDate = '';
    this.editExpiryTime = '';
  }

  updateAccess(): void {
  if (!this.selectedAccess) return;

  let expiryAt = '';

  if (this.editExpiryDate && this.editExpiryTime) {
    const date = new Date(this.editExpiryDate)
      .toISOString()
      .split('T')[0];

    let [_, h, m, ampm] =
      this.editExpiryTime.match(/(\d+):(\d+)\s*(AM|PM)?/i) || [];

    let hours = parseInt(h || '0', 10);

    if (ampm?.toUpperCase() === 'PM' && hours < 12) hours += 12;
    if (ampm?.toUpperCase() === 'AM' && hours === 12) hours = 0;

    expiryAt = `${date} ${hours.toString().padStart(2, '0')}:${(m || '00')}:00`;
  }

  this.apiService.updateDocumentAccess(this.selectedAccess.id, {
    expiry_at: expiryAt,
  }).subscribe({
    next: () => {
      alert('Access updated successfully');
      this.closeEditAccess();
      this.getRecordsAccess();
      this.getStatusCounts();
    },
    error: (err: any) => {
      console.error(err);
      alert(err?.error?.message || 'Failed to update access');
    },
  });
}

showUrlPopup = false;
selectedAccessUrl = '';

getFileNameFromUrl(url: string): string {
  if (!url) return '-';

  const cleanUrl = url.split('?')[0];

  return decodeURIComponent(
    cleanUrl.substring(cleanUrl.lastIndexOf('/') + 1)
  );
}

openUrlPopup(url: string): void {
  this.selectedAccessUrl = url;
  this.showUrlPopup = true;
}

copyUrl(): void {
  navigator.clipboard.writeText(this.selectedAccessUrl);

  alert('URL copied successfully');
}
formatExpiryDate(date: string): string {
  if (!date) return '-';

  return new Date(date).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

getDaysLeft(dateTime: string): string {
  if (!dateTime) return '-';

  const target = new Date(dateTime);
  const now = new Date();

  const diffMs = target.getTime() - now.getTime();
  const isFuture = diffMs > 0;

  const absMs = Math.abs(diffMs);

  const seconds = Math.floor(absMs / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const weeks = Math.floor(days / 7);
  const months = Math.floor(days / 30);
  const years = Math.floor(days / 365);
  const decades = Math.floor(years / 10);

  let value: number;
  let unit: string;

  if (seconds < 60) {
    value = seconds;
    unit = 'second';
  } else if (minutes < 60) {
    value = minutes;
    unit = 'minute';
  } else if (hours < 24) {
    value = hours;
    unit = 'hour';
  } else if (days < 7) {
    value = days;
    unit = 'day';
  } else if (weeks < 4) {
    value = weeks;
    unit = 'week';
  } else if (months < 12) {
    value = months;
    unit = 'month';
  } else if (years < 10) {
    value = years;
    unit = 'year';
  } else {
    value = decades;
    unit = 'decade';
  }

  const label = `${value} ${unit}${value !== 1 ? 's' : ''}`;

  return isFuture ? `${label} left` : `${label} ago`;
}

getAccessStatusClass(item: any): string {
  if (item.access_status === 'No Access') {
    return 'status-red';
  }

  if (!item.expires_at) {
    return 'status-green';
  }

  const today = new Date();
  const expiry = new Date(item.expires_at);

  today.setHours(0, 0, 0, 0);
  expiry.setHours(0, 0, 0, 0);

  const diffDays = Math.ceil(
    (expiry.getTime() - today.getTime()) /
    (1000 * 60 * 60 * 24)
  );

  if (diffDays > 3) {
    return 'status-green';
  }

  if (diffDays >= 1 && diffDays <= 3) {
    return 'status-yellow';
  }

  if (diffDays === 0) {
    return 'status-orange';
  }

  return 'status-red';
}
}
