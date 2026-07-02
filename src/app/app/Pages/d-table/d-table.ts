import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { ApplicationConfig } from '@angular/core';
import { provideNativeDateAdapter } from '@angular/material/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ZardSelectComponent } from '../../../shared/components/select/select.component';
import { ZardAlertComponent } from '../../../shared/components/alert/alert.component';
import { ZardSelectItemComponent } from '../../../shared/components/select/select-item.component';
import { ApiService } from '../../../../services/api';
import { DynamicTable } from '../dynamic-table/dynamic-table';
import { PaginationComponent } from '../../../shared/components/ui/pagination/pagination';
import { FormsModule } from '@angular/forms';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatNativeDateModule } from '@angular/material/core';
import { NgxMaterialTimepickerModule } from 'ngx-material-timepicker';
import { ZardButtonComponent } from '../../../shared/components/button';
import { AppDrawerComponent } from '../../../shared/components/app-drawer-sidebar/sidebar-menu.component';
import { lucideRefreshCw } from '@ng-icons/lucide';
import { lucideEye, lucideInfo, lucidePen, lucideShare2, lucideListFilter } from '@ng-icons/lucide';
import { lucideHistory } from '@ng-icons/lucide';
import { NgIcon, provideIcons } from '@ng-icons/core';


export const appConfig: ApplicationConfig = {
  providers: [provideNativeDateAdapter()],
};

@Component({
  selector: 'app-d-table',
  standalone: true,
  imports: [
    CommonModule,
    DynamicTable,
    // PaginationComponent,
    FormsModule,
    MatSidenavModule,
    MatButtonModule,
    RouterModule,
    ZardButtonComponent,
    MatCheckboxModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatInputModule,
    ZardSelectComponent,
    ZardSelectItemComponent,
    ZardAlertComponent,
    AppDrawerComponent,
    MatNativeDateModule,
    NgxMaterialTimepickerModule,
    NgIcon,
  ],
  templateUrl: './d-table.html',
  styleUrls: ['./d-table.css'],
  providers: [
    provideIcons({
      lucideRefreshCw,
      lucideEye,
      lucideInfo,
      lucideHistory,
      lucidePen,
      lucideShare2,
      lucideListFilter,
    }),
  ],
})
export class DTable implements OnInit {
  private apiService = inject(ApiService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private sanitizer = inject(DomSanitizer);


  showHistorySidenav = false;
  historyLoading = false;
  // showHistorySidenav = false;
  showDocumentViewer = false;
  isPreviewable = false;
  isImagePreview = false;
  downloadUrl = '';
  selectedDocumentName = '';
  selectedDocumentUrl: SafeResourceUrl | null = null;

  showViewSidenav = false;
  viewFileUrl: SafeResourceUrl | null = null;
  viewFileName = '';
  selectedDocumentDetails: any = null;
  showDocumentDetailsSidenav = false;
  documents: any[] = [];
  viewAccessRecords: any[] = [];
  historyDocumentId: number | null = null;
  historyCurrentPage = 1;
  historyPageSize = 10;
  historyTotalRecords = 0;
  historyTotalPages = 1;
  historyPageSizeOptions: number[] = [10, 25, 50, 100];

  loading = false;
  errorMessage = '';

  get historyStartIndex(): number {
    if (!this.historyTotalRecords) {
      return 0;
    }

    return (this.historyCurrentPage - 1) * this.historyPageSize + 1;
  }

  get historyEndIndex(): number {
    if (!this.historyTotalRecords) {
      return 0;
    }

    return Math.min(this.historyCurrentPage * this.historyPageSize, this.historyTotalRecords);
  }

  currentPage = 1;
  pageSize = 10;
  totalRecords = 0;
  totalPages = 1;

  showAccessSidenav = false;
  showUpdateSidenav = false;
  showFilters = false;

  sortBy = '';
  sortOrder: 'ASC' | 'DESC' | '' = '';

  sortableColumns = [
    'id',
    'name',
    'file_key',
    'is_public',
    'is_active',
    'is_sharable',
  ];

  selectedDocument: any = null;

  accessId: number | null = null;
  counterpartyName = '';
  counterpartyEmail = '';
  accessType = 'email';

  showUploadSidenav = false;
  selectedFile: File | null = null;
  documentName = '';
  isPublic = false;
  isActive = true;
  documentExpiryDate: Date | null = null;

  expiryDate = '';
  expiryTime = '';

  showUpdateDocumentSidenav = false;
  updateDocumentId: number | null = null;
  updateDocumentName = '';
  updateIsPublic = false;
  updateIsActive = true;
  updateIsSharable = true;
  updateExpiryDate = '';
  updateExpiryTime = '';

  documentColumns = [
    'id',
    'name',
    'file_key',
    'is_public',
    'is_active',
    'is_sharable',
    'expiry_at',
    'actions',
  ];

  filters = {
    search: '',
    id: '',
    name: '',
    isPublic: '',
    isActive: '',
    createdBy: '',
    createdAtFrom: '',
    createdAtTo: '',
  };

  drawer = {
    opened: false,
    type: '',
    title: '',
    data: null as any,
  };

  shareHistoryLoading = false;

  ngOnInit(): void {
    this.getDocuments();
  }

  getDocuments(): void {
    this.loading = true;
    this.errorMessage = '';

    const backendSortBy = this.getSortColumn(this.sortBy);

    this.apiService
      .getDocuments(
        this.currentPage,
        this.pageSize,
        this.filters,
        backendSortBy,
        this.sortOrder
      )
      .subscribe({
        next: (response: any) => {
          if (response?.success === false) {
            this.documents = [];
            this.totalRecords = 0;
            this.totalPages = 1;
          } else {
            const docs = Array.isArray(response?.data)
              ? response.data
              : response?.data?.records || [];

            this.documents = docs.map((doc: any) => ({
              ...doc,
              is_public: doc.is_public ?? doc.isPublic ?? false,
              is_active: doc.is_active ?? doc.isActive ?? false,
              is_sharable: doc.is_sharable ?? doc.isSharable ?? false,
              expiry_at: doc.expiry_at ?? doc.expiryDate ?? null,
              file_key: doc.file_key ?? doc.fileKey ?? '',
              created_by: doc.created_by ?? doc.createdBy ?? null,
              created_at: doc.created_at ?? doc.createdAt ?? null,
              updated_at: doc.updated_at ?? doc.updatedAt ?? null,
            }));

            const meta = response?.meta || response?.data?.pagination || {};

            this.currentPage = Number(meta.page) || this.currentPage;
            this.pageSize = Number(meta.limit) || this.pageSize;
            this.totalRecords = Number(meta.total) || this.documents.length;
            this.totalPages =
              Number(meta.totalPages) ||
              Math.ceil(this.totalRecords / this.pageSize) ||
              1;
          }

          this.loading = false;
          this.cdr.detectChanges();
        },

        error: (err: any) => {
          console.error(err);
          this.errorMessage = 'Failed to load documents';
          this.loading = false;
          this.cdr.detectChanges();
        },
      });
  }

  applyFilters(): void {
    this.currentPage = 1;
    this.getDocuments();
  }

  onSortChange(event: any): void {
    this.sortBy = event.sortBy;
    this.sortOrder = event.sortOrder;
    this.currentPage = 1;
    this.getDocuments();
  }

  clearFilters(): void {
    this.filters = {
      search: '',
      id: '',
      name: '',
      isPublic: '',
      isActive: '',
      createdBy: '',
      createdAtFrom: '',
      createdAtTo: '',
    };

    this.currentPage = 1;
    this.getDocuments();
  }

  onPageChange(event: any): void {
    this.currentPage =
      typeof event === 'number' ? event : event?.page || event?.pageIndex + 1 || 1;
    this.getDocuments();
  }

  onPageSizeChange(size: number): void {
    this.pageSize = size;
    this.currentPage = 1;
    this.getDocuments();
  }

  formatExpiryDate(date: string): string {
    if (!date) return '-';

    return new Date(date).toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  }

  openUploadSidenav(): void {
    this.showUploadSidenav = true;
  }

  closeUploadSidenav(): void {
    this.showUploadSidenav = false;
    this.selectedFile = null;
    this.documentName = '';
    this.isPublic = false;
    this.isActive = true;
    this.documentExpiryDate = null;
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.selectedFile = input.files?.[0] || null;
  }

  uploadDocument(): void {
    if (!this.selectedFile || !this.documentName) {
      alert('Please enter name and choose file');
      return;
    }

    this.loading = true;

    this.apiService
      .uploadDocument(
        this.selectedFile,
        this.documentName,
        this.isPublic === true,
        this.documentExpiryDate
      )
      .subscribe({
        next: () => {
          this.loading = false;
          this.closeUploadSidenav();
          this.getDocuments();
        },
        error: (err: any) => {
          console.error(err);
          this.errorMessage = 'Upload failed';
          this.loading = false;
        },
      });
  }

  shareDocument(): void {
    if (!this.selectedDocument) {
      alert('No document selected');
      return;
    }

    if (!this.counterpartyName.trim()) {
      alert('Please enter name');
      return;
    }

    if (!this.counterpartyEmail.trim()) {
      alert('Please enter email');
      return;
    }

    let expiryAt = '';

    if (this.expiryDate && this.expiryTime) {
      const selectedDate = new Date(this.expiryDate);

      const year = selectedDate.getFullYear();
      const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
      const day = String(selectedDate.getDate()).padStart(2, '0');

      let hours = '00';
      let minutes = '00';

      const timeParts = this.expiryTime.match(/(\d+):(\d+)\s*(AM|PM)?/i);

      if (timeParts) {
        let h = parseInt(timeParts[1], 10);
        minutes = timeParts[2].padStart(2, '0');

        const ampm = timeParts[3]?.toUpperCase();

        if (ampm === 'PM' && h < 12) h += 12;
        if (ampm === 'AM' && h === 12) h = 0;

        hours = h.toString().padStart(2, '0');
      }

      expiryAt = `${year}-${month}-${day} ${hours}:${minutes}:00`;
    }

    const body: any = {
      document_id: this.selectedDocument.id,
      type: this.accessType,
      counterparty_name: this.counterpartyName.trim(),
      counterparty_email: this.counterpartyEmail.trim(),
    };

    if (expiryAt) {
      body.expiry_at = expiryAt;
    }

    const confirmed = confirm(
      `Are you sure you want to share "${this.selectedDocument.name}" with ${this.counterpartyName} (${this.counterpartyEmail})?`
    );

    if (!confirmed) return;

    this.loading = true;

    this.apiService.shareDocument(body).subscribe({
      next: (res: any) => {
  console.log('Share success');

  this.loading = false;
  this.accessId = res?.data?.id;

  this.closeAccessSidenav();

  alert('Access granted');
},
      error: (err: any) => {
        this.loading = false;
        console.error(err);
        alert('Share failed');
      },
    });
  }

  getSortColumn(column: string): string {
    const sortMap: any = {
      id: 'id',
      name: 'name',
      file_key: 'file_key',
      is_public: 'isPublic',
      is_active: 'isActive',
      is_sharable: 'isSharable',
    };

    return sortMap[column] || column;
  }

  openShareSidenav(item: any): void {
    this.selectedDocument = item;
    this.accessId = null;
    this.counterpartyName = '';
    this.counterpartyEmail = '';
    this.expiryDate = '';
    this.expiryTime = '';
    this.showAccessSidenav = true;
  }

  openUpdateDocumentSidenav(item: any): void {
    this.updateDocumentId = item.id;
    this.updateDocumentName = item.name ?? '';
    this.updateIsPublic = (item.is_public ?? item.isPublic ?? false) === true;
    this.updateIsActive = (item.is_active ?? item.isActive ?? false) === true;
    this.updateIsSharable = (item.is_sharable ?? item.isSharable ?? false) === true;

    const expiry = item.expiry_at ?? item.expiryDate;

if (expiry) {
  const date = new Date(expiry);

  // Date
  this.updateExpiryDate = date.toISOString().split('T')[0];

  // Time
  this.updateExpiryTime = date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
} else {
  this.updateExpiryDate = '';
  this.updateExpiryTime = '';
}

    this.showUpdateDocumentSidenav = true;
  }

  closeAccessSidenav(): void {
    this.showAccessSidenav = false;
    this.selectedDocument = null;
    this.accessId = null;
    this.counterpartyName = '';
    this.counterpartyEmail = '';
    this.accessType = 'email';
  }

  closeUpdateDocumentSidenav(): void {
    this.showUpdateDocumentSidenav = false;
    this.updateDocumentId = null;
    this.updateDocumentName = '';
    this.updateIsPublic = false;
    this.updateIsActive = true;
    this.updateIsSharable = true;
    this.updateExpiryDate = '';
    
  }

  updateDocument(): void {

  if (!this.updateDocumentId) {
    alert('Document ID missing');
    return;
  }

  let expiryAt = '';

  if (this.updateExpiryDate && this.updateExpiryTime) {

    const selectedDate = new Date(this.updateExpiryDate);

    const year = selectedDate.getFullYear();
    const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
    const day = String(selectedDate.getDate()).padStart(2, '0');

    let hours = '00';
    let minutes = '00';

    const timeParts = this.updateExpiryTime.match(/(\d+):(\d+)\s*(AM|PM)?/i);

    if (timeParts) {

      let h = parseInt(timeParts[1], 10);

      minutes = timeParts[2].padStart(2, '0');

      const ampm = timeParts[3]?.toUpperCase();

      if (ampm === 'PM' && h < 12) h += 12;
      if (ampm === 'AM' && h === 12) h = 0;

      hours = h.toString().padStart(2, '0');
    }

    expiryAt = `${year}-${month}-${day} ${hours}:${minutes}:00`;
  }

  const body = {
    name: this.updateDocumentName,
    is_public: this.updateIsPublic,
    is_active: this.updateIsActive,
    is_sharable: this.updateIsSharable,
    expiry_at: expiryAt
  };

  console.log(body);

  this.loading = true;

  this.apiService.updateDocument(this.updateDocumentId, body).subscribe({
    next: () => {
      this.loading = false;
      alert('Document updated');
      this.closeUpdateDocumentSidenav();
      this.getDocuments();
    },
    error: (err) => {
      this.loading = false;
      console.error(err);
      alert('Failed to update document');
    }
  });
}

  viewDocument(item: any): void {
    this.showHistorySidenav = true;
    this.shareHistoryLoading = true;
    this.historyDocumentId = item.id;
    this.historyCurrentPage = 1;
    this.historyPageSize = 10;
    this.viewFileName = item.name || item.file_key || 'Document';
    this.getHistoryRecords();
  }

  getHistoryRecords(): void {
    if (!this.historyDocumentId) {
      this.viewAccessRecords = [];
      this.historyTotalRecords = 0;
      this.historyTotalPages = 1;
      this.shareHistoryLoading = false;
      return;
    }

    this.shareHistoryLoading = true;

    const filters = {
      documentId: this.historyDocumentId,
    };

    this.apiService
      .getDocumentRecordsAccess(
        this.historyCurrentPage,
        this.historyPageSize,
        filters,
        '',
        ''
      )
      .subscribe({
        next: (res: any) => {
          this.viewAccessRecords = Array.isArray(res?.data)
            ? res.data
            : res?.data?.records || [];

          const meta = res?.meta || res?.data?.pagination || {};
          this.historyCurrentPage = Number(meta.page) || this.historyCurrentPage;
          this.historyPageSize = Number(meta.limit) || this.historyPageSize;
          this.historyTotalRecords = Number(meta.total) || this.viewAccessRecords.length;
          this.historyTotalPages =
            Number(meta.totalPages) ||
            Math.ceil(this.historyTotalRecords / this.historyPageSize) ||
            1;

          this.shareHistoryLoading = false;
          this.cdr.detectChanges();
        },
        error: (err: any) => {
          this.shareHistoryLoading = false;
          this.viewAccessRecords = [];
          this.historyTotalRecords = 0;
          this.historyTotalPages = 1;
          console.error(err);
          alert(err?.error?.message || 'Failed to view access records');
        },
      });
  }

  onHistoryPageChange(page: number): void {
    this.historyCurrentPage = page;
    this.getHistoryRecords();
  }

  onHistoryPageSizeChange(size: number): void {
    this.historyPageSize = size;
    this.historyCurrentPage = 1;
    this.getHistoryRecords();
  }

  closeHistorySidenav(): void {
    this.showHistorySidenav = false;
    this.viewAccessRecords = [];
    this.historyDocumentId = null;
    this.historyCurrentPage = 1;
    this.historyPageSize = 10;
    this.historyTotalRecords = 0;
    this.historyTotalPages = 1;
    this.viewFileName = '';
    this.shareHistoryLoading = false;
  }

  revokeAccess(item: any): void {
    const confirmed = confirm(`Revoke access for ${item.counterparty_name}?`);
    if (!confirmed) return;

    this.loading = true;

    this.apiService.revokeDocumentAccess(item.id).subscribe({
      next: () => {
        this.loading = false;
        item.access_status = 'No Access';
        alert('Access revoked successfully');
      },
      error: (err: any) => {
        this.loading = false;
        console.error(err);
        alert(err?.error?.message || 'Failed to revoke access');
      },
    });
  }





  openDocumentFile(item: any): void {
    if (!item?.url) {
      alert('Document URL not found');
      return;
    }

    const cleanUrl = item.url.split(/[?#]/)[0];
    const extension = cleanUrl.split('.').pop()?.toLowerCase();

    const imageTypes = [
      'png',
      'jpg',
      'jpeg',
      'webp',
      'gif',
    ];
    const previewableTypes = [...imageTypes, 'pdf'];

    this.selectedDocumentName = item.name;
    this.downloadUrl = item.url;
    this.selectedDocumentUrl = null;
    this.isImagePreview = extension ? imageTypes.includes(extension) : false;

    this.isPreviewable =
      extension ? previewableTypes.includes(extension) : false;

    if (this.isPreviewable) {
      const previewUrl =
        extension === 'pdf' ? this.getPdfFitUrl(item.url) : item.url;

      this.selectedDocumentUrl =
        this.sanitizer.bypassSecurityTrustResourceUrl(previewUrl);
    }

    this.showDocumentViewer = true;
  }

  closeDocumentViewer(): void {
    this.showDocumentViewer = false;
    this.selectedDocumentUrl = null;
    this.downloadUrl = '';
    this.selectedDocumentName = '';
    this.isPreviewable = false;
    this.isImagePreview = false;
  }

  private getPdfFitUrl(url: string): string {
    const separator = url.includes('#') ? '&' : '#';
    return `${url}${separator}view=FitH&zoom=page-fit`;
  }

  // openDocumentDetails(document: any): void {
  //   this.selectedDocumentDetails = document;
  //   this.showDocumentDetailsSidenav = true;
  // }

  openDocumentDetails(document: any): void {
    this.selectedDocumentDetails = document;
    this.showDocumentDetailsSidenav = true;
  }

  closeDocumentDetailsSidenav(): void {
    this.showDocumentDetailsSidenav = false;
    this.selectedDocumentDetails = null;
  }

  openDrawer(type: string, item?: any) {

    this.drawer.opened = true;
    this.drawer.type = type;
    this.drawer.data = item;

    switch (type) {

      case 'upload':
        this.drawer.title = 'Upload Document';
        break;

      case 'details':
        this.drawer.title = 'Document Details';
        this.selectedDocumentDetails = item;
        break;

      case 'share':
        this.drawer.title = 'Share Document';
        this.selectedDocument = item;

        this.counterpartyName = '';
        this.counterpartyEmail = '';
        this.expiryDate = '';
        this.expiryTime = '';
        break;

      case 'update':
        this.drawer.title = 'Update Document';

        this.updateDocumentId = item.id;
        this.updateDocumentName = item.name;

        this.updateIsPublic = item.is_public;
        this.updateIsActive = item.is_active;
        this.updateIsSharable = item.is_sharable;

        this.updateExpiryDate = item.expiry_at;
        break;

      case 'history':
        this.drawer.title = 'Access History';

        this.selectedDocument = item;

        this.viewDocument(item);
        break;
    }
  }

  closeDrawer() {
    this.drawer.opened = false;
    this.drawer.type = '';
    this.drawer.data = null;
  }

}
