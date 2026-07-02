import {
  Component,
  ElementRef,
  OnInit,
  ViewChild,
  ChangeDetectorRef,
  ChangeDetectionStrategy,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatTooltipModule } from '@angular/material/tooltip';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { MatSelectModule } from '@angular/material/select';
import { lucideReceiptText, lucideEye, lucideRefreshCw, lucideClockFading,lucideRotateCcw, lucideListFilter, lucideCheckSquare, lucideCircleX } from '@ng-icons/lucide';
import { ZardButtonComponent } from '../../shared/components/button';
import {
  ZardDialogDeclarativeComponent,
  ZardDialogContentComponent,
  ZardDialogHeaderComponent,
  ZardDialogTitleComponent,
  ZardDialogDescriptionComponent,
  ZardDialogFooterComponent
} from '../../shared/components/dialog/dialog-declarative.component';
import { ZardSelectComponent } from '../../shared/components/select/select.component';
import { ZardSelectItemComponent } from '../../shared/components/select/select-item.component';
import { ZardInputDirective } from '../../shared/components/input';
import { ApiService } from '../../../services/api';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatButtonModule } from '@angular/material/button';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';

import {
  DynamicTable,
  SortEvent,
  PageEvent,
} from '../d-table/d-table';

import { LoaderComponent } from '../../shared/components/ui/loader/loader';
import { ZardAlertComponent } from '../../shared/components/alert/alert.component';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';

interface BatchMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  sortBy: string;
  sortOrder: 'ASC' | 'DESC' | '';
  allowedSortColumns: string[];
}

const today = new Date();
const month = today.getMonth();
const year = today.getFullYear();


@Component({
  selector: 'app-batches',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    DynamicTable,
    RouterModule,
    MatSelectModule,
    NgIconComponent,
    ZardButtonComponent,
    ZardInputDirective,

    ZardAlertComponent,
    ZardDialogDeclarativeComponent,
    ZardDialogContentComponent,
    MatSidenavModule,
    MatButtonModule,
    MatTooltipModule,
    ZardDialogHeaderComponent,
    ZardDialogTitleComponent,
    ZardDialogDescriptionComponent,
    ZardDialogFooterComponent,
    ZardSelectComponent,
    ZardSelectItemComponent,
    MatFormFieldModule,
    MatDatepickerModule,
    ReactiveFormsModule,
  ],
  templateUrl: './batches.html',
  styleUrl: './batches.css',
  providers: [provideNativeDateAdapter()],
  viewProviders: [provideIcons({
    lucideReceiptText,
    lucideClockFading,
    lucideCheckSquare,
    lucideEye,
    lucideRefreshCw,
    lucideRotateCcw,
    lucideListFilter,
    lucideCircleX

  })],
  changeDetection: ChangeDetectionStrategy.OnPush,

})
export class Batches implements OnInit {
  readonly campaignOne = new FormGroup({
    createdFrom: new FormControl<Date | null>(null),
    createdTo: new FormControl<Date | null>(null),
  });
  readonly campaignTwo = new FormGroup({
    start: new FormControl(new Date(year, month, 15)),
    end: new FormControl(new Date(year, month, 19)),
  });

  @ViewChild('fileUpload') fileUploadRef!: ElementRef<HTMLInputElement>;

  private apiService = inject(ApiService);
  private cdr = inject(ChangeDetectorRef);
  private router = inject(Router);

  activeTab: 'batches' | 'sp-records' = 'batches';

  showFilters = false;
  showUploadModal = false;
  selectedFile: File | null = null;
  isDragging = false;

  batches: any[] = [];
  batchColumns: string[] = [
    'id',
    'file_path',
    'status',
    'total_count',
    'created_at',
    'actions',
  ];

  stats = {
    total: 0,
    completed: 0,
    pending: 0,
    errors: 0,
  };

  selectedBatch: any = null;
  drawerOpened = false;

  batchPage = 1;
  batchPageSize = 10;
  batchTotalItems = 0;
  batchTotalPages = 1;

  batchSortBy = '';
  batchSortOrder: 'ASC' | 'DESC' | '' = '';

  batchAllowedSortColumns: string[] = [
    'id',
      'status',
    'total_count',
    'created_at',
  ];

  columnLabels: { [key: string]: string } = {
    id: 'ID',
    batchId: 'Batch ID',
    deliverName: 'Delivery Name',
    districtName: 'District Name',
    dCoordinates: 'Coordinates',
    sellerPersonCount: 'Seller Count',
    status: 'Status',
    createdAt: 'Created At'
  };

  spColumns: string[] = [
    'id',
    'sp_name',
    'district_name',
    'sp_coordinates',
    'actions',
  ];

  loading = false;
  errorMessage = '';
  successMessage = '';
  infoMessage = '';

  filters = {
    id: '',
    status: '',
    fileType: '',
    totalCountOperator: '',
    totalCountValue: null,
    createdFrom: '',
    createdTo: '',
  };

  statusOptions = ['pending', 'success', 'error'];
  fileTypeOptions = ['csv', 'xlsx', 'xls'];

  countOperators = [
    { label: 'Greater Than', value: '>' },
    { label: 'Less Than', value: '<' },
    { label: 'Equal To', value: '=' },
  ];
  showAdvancedStatusFilters = false;

  advancedStatusFilters: {
    [key: string]: {
      operator: string;
      value: number | null;
    };
  } = {
      success: { operator: '', value: null },
      error: { operator: '', value: null },
      pending: { operator: '', value: null },
    };

  setAdvancedOperator(status: string, operator: string): void {
    this.advancedStatusFilters[status].operator = operator;
  }

  constructor() { }

  ngOnInit(): void {
    if (this.router.url.includes('sp-records')) {
      this.activeTab = 'sp-records';
    } else {
      this.activeTab = 'batches';
      this.fetchBatches();
      this.fetchStats();
    }
  }

  fetchBatches(): void {
    this.loading = true;
    this.errorMessage = '';

    this.apiService.getBatches(
      this.batchPage,
      this.batchPageSize,
      {
        ...this.filters,
        advancedStatusFilters: this.advancedStatusFilters,
      },
      this.batchSortBy,
      this.batchSortOrder
    )
      .subscribe({
        next: response => {
          const raw =
  response?.data?.records ??
  response?.records ??
  response?.data ??
  [];

this.batches = Array.isArray(raw) ? raw : [];
          //           console.log(
          //   'API SORTED IDS:',
          //   this.batches.map(x => x.id)
          // );

         const pagination = response?.data?.pagination;

          if (pagination) {
  this.batchPage = pagination.page;
  this.batchPageSize = pagination.limit;
  this.batchTotalItems = pagination.total;
  this.batchTotalPages = Math.ceil(
    pagination.total / pagination.limit
  );
}

          if (this.batches.length > 0 && this.batchColumns.length === 0) {
            this.batchColumns = Object.keys(this.batches[0]).filter(
              key =>
                !key.startsWith('_') &&
                key !== '__v' &&
                key !== 'updatedAt',
            );

            if (!this.batchColumns.includes('actions')) {
              this.batchColumns.push('actions');
            }
          }

          setTimeout(() => {
            this.loading = false;
            this.cdr.detectChanges();
          });
        },

        error: err => {
          console.error(err);
          this.errorMessage = `Could not connect to backend (${err.status || 'network error'})`;

          setTimeout(() => {
            this.loading = false;
            this.cdr.detectChanges();
          });
        },
      });
  }
  fetchStats(): void {
    this.apiService.getBatchStats().subscribe({
      next: (response) => {
        console.log('STATS RESPONSE =>', response);

        const data = response?.data || response;

        this.stats.total = data.total_count || 0;
        this.stats.completed = data.completed || data.success || 0;
        this.stats.pending = data.pending || 0;
        this.stats.errors = data.errors || 0;

        this.cdr.detectChanges();
      },

      error: (error) => {
        console.error('STATS ERROR =>', error);
      }
    });
  }

  onBatchPageChange(event: PageEvent): void {
    this.batchPage = event.page;
    this.fetchBatches();
  }



  onBatchPageSizeChange(size: number): void {
    this.batchPageSize = size;
    this.batchPage = 1;
    this.fetchBatches();
  }
  formatCreatedAt(date: string): string {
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

  onBatchSortChange(event: SortEvent): void {
    this.batchSortBy = event.sortBy;
    this.batchSortOrder = event.sortOrder;
    this.batchPage = 1;
    this.fetchBatches();
  }

  switchTab(tab: 'batches' | 'sp-records'): void {
    this.activeTab = tab;

    if (tab === 'batches') {
      this.fetchBatches();
    }
  }

  openUploadModal(): void {
    this.showUploadModal = true;
    this.selectedFile = null;
    this.errorMessage = '';
  }

  closeUploadModal(): void {
    this.showUploadModal = false;
    this.selectedFile = null;
    this.isDragging = false;
  }

  triggerUpload(): void {
    this.fileUploadRef.nativeElement.click();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (file) {
      this.selectedFile = file;
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = true;
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;

    const file = event.dataTransfer?.files?.[0];

    if (file) {
      this.selectedFile = file;
    }
  }

  confirmUpload(): void {
    if (!this.selectedFile) return;

    this.loading = true;
    this.errorMessage = '';

    this.apiService.uploadBatch(this.selectedFile).subscribe({
      next: () => {
        this.successMessage = 'Batch uploaded successfully';
        setTimeout(() => this.successMessage = '', 3000);
        this.closeUploadModal();
        this.batchPage = 1;
        this.batchColumns = [];
        this.fetchBatches();
        this.fetchStats();
      },

      error: error => {
        console.error(error);
        this.errorMessage =
          error.error?.message || error.message || 'Batch upload failed';

        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }
  viewBatch(batchId: number): void {
    this.router.navigateByUrl('/', {
      skipLocationChange: true
    }).then(() => {
      this.router.navigate(['/batch', batchId]);
    });
  }

  processBatch(batchId: number): void {
    this.loading = true;

    this.apiService.processBatch(batchId).subscribe({
      next: response => {
        console.log(response);
        this.successMessage = 'Batch processed successfully';
        setTimeout(() => this.successMessage = '', 1000);
        this.fetchBatches();
        this.fetchStats();
      },

      error: error => {
        console.error(error);
        this.errorMessage = error.error?.message || 'Failed to process batch';
        this.loading = false;
      },
    });
  }

  processSp(spId: number): void {
    this.infoMessage = `Processing SP record #${spId}...`;
    setTimeout(() => this.infoMessage = '', 3000);
  }

  applyFilters() {

    const fromDate = this.campaignOne.value.createdFrom;
    const toDate = this.campaignOne.value.createdTo;

    this.filters.createdFrom = fromDate
      ? new Date(fromDate).toISOString().split('T')[0]
      : '';

    this.filters.createdTo = toDate
      ? new Date(toDate).toISOString().split('T')[0]
      : '';

    console.log(this.filters.createdFrom);
    console.log(this.filters.createdTo);

    this.batchPage = 1;
    this.fetchBatches();
  }

  clearFilters() {

    this.filters = {
      id: '',
      status: '',
      fileType: '',
      totalCountOperator: '',
      totalCountValue: null,
      createdFrom: '',
      createdTo: '',
    };

    this.advancedStatusFilters = {
      success: { operator: '', value: null },
      error: { operator: '', value: null },
      pending: { operator: '', value: null },
    };

    this.showAdvancedStatusFilters = false;

    this.campaignOne.reset();

    this.batchPage = 1;

    this.fetchBatches();
  }

  formatHeader(col: string): string {
    if (!col) return '';

    return col
      .replace(/_/g, ' ')
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .trim();
  }
  openBatchDetails(batch: any): void {
    this.selectedBatch = batch;
    this.drawerOpened = true;
    this.cdr.detectChanges();
  }
  getSelectedFilters(): string[] {
    const selected: string[] = [];

    if (this.filters.status) {
      selected.push(`Status: ${this.filters.status}`);
    }

    if (this.filters.totalCountOperator && this.filters.totalCountValue !== null) {
      selected.push(
        `Total Count ${this.filters.totalCountOperator} ${this.filters.totalCountValue}`
      );
    }

    if (this.filters.createdFrom) {
      selected.push(`From: ${this.filters.createdFrom}`);
    }

    if (this.filters.createdTo) {
      selected.push(`To: ${this.filters.createdTo}`);
    }

    Object.keys(this.advancedStatusFilters).forEach(status => {
      const filter = this.advancedStatusFilters[status];

      if (filter.operator && filter.value !== null) {
        selected.push(
          `${status}: ${filter.operator} ${filter.value}`
        );
      }
    });

    return selected;
  }

  closeBatchDetails(): void {
    this.drawerOpened = false;
    this.selectedBatch = null;
    this.cdr.detectChanges();
  }

  confirmProcessBatch(item: any): void {
    const confirmed = confirm(
      `Are you sure you want to process batch #${item.id}?`
    );

    if (!confirmed) return;

    this.processBatch(item.id);
  }

}