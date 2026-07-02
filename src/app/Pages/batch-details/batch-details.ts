
import {
  Component,
  OnInit,
  inject,
  ChangeDetectorRef,
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormControl } from '@angular/forms';
import { Observable } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { AsyncPipe } from '@angular/common';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatSidenavModule } from '@angular/material/sidenav';
import { ApiService } from '../../../services/api';

import {
  DynamicTable,
  SortEvent,
  PageEvent,
} from '../d-table/d-table';
import { LoaderComponent } from '../../shared/components/ui/loader/loader';
import { ErrorBoxComponent } from '../../shared/components/ui/error-box/error-box';
import { ZardButtonComponent } from '../../shared/components/button/button.component';
import { ZardInputDirective } from '../../shared/components/input/input.directive';
import { ZardCardComponent } from '../../shared/components/card/card.component';
import { ZardSelectComponent } from '../../shared/components/select/select.component';
import { ZardSelectItemComponent } from '../../shared/components/select/select-item.component';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { lucideListFilter, lucideEye, lucideChevronDown } from '@ng-icons/lucide';
import { Breadc } from '../../breadc/breadc';
import { CdkPortalOutlet } from "@angular/cdk/portal";
// import { ZardAlertComponent } from "@/shared/components/alert/alert.component";

interface RecordMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  sortBy: string;
  sortOrder: 'ASC' | 'DESC' | '';
  allowedSortColumns: string[];
}

@Component({
  selector: 'app-batch-details',
  standalone: true,
  imports: [
    CommonModule,
    Breadc,
    DynamicTable,
    NgIconComponent,
    FormsModule,
    LoaderComponent, MatFormFieldModule,
    MatInputModule,
    MatAutocompleteModule,
    MatSelectModule,
    MatOptionModule,
    ReactiveFormsModule,
    // AsyncPipe,
    ErrorBoxComponent,
    ZardButtonComponent,
    ZardInputDirective,
    ZardCardComponent,
    ZardSelectComponent,
    MatSidenavModule,
    ZardSelectItemComponent,
    // CdkPortalOutlet
  ],
  templateUrl: './batch-details.html',
  styleUrls: ['./batch-details.css'],
  providers: provideIcons({ lucideListFilter, lucideEye, lucideChevronDown })
})
export class BatchDetails implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private apiService = inject(ApiService);
  private cdr = inject(ChangeDetectorRef);

  batchId!: number;

  records: any[] = [];
  recordColumns = [
  'id',
  'batch_id',
  'name',
  'district_name',
  'coordinates',
  'seller_person_count',
  'actions'
  ];
  spDrawerOpened = false;
  spLoading = false;
  spErrorMessage = '';
  selectedSpRecord: any = null;
  spRecords: any[] = [];

  spColumns = [
    'spId',
    'id',
    'sp_name',
    'district_name',
    'sp_coordinates',
  ];

  myControl = new FormControl('');
  deliveryControl = new FormControl('');

  options: string[] = [];
  deliveryOptions: string[] = [];

  selectedRecord: any = null;
  drawerOpened = false;

  showFilters = false;

  filteredOptions!: Observable<string[]>;
  filteredDeliveryOptions!: Observable<string[]>;

  readonly ALL_DISTRICTS_OPTION = '__ALL_DISTRICTS__';

  constructor() {

    this.filteredOptions = this.myControl.valueChanges.pipe(
      startWith(''),
      map(value => this._filter(value || ''))
    );

    this.filteredDeliveryOptions = this.deliveryControl.valueChanges.pipe(
      startWith(''),
      map(value => this._deliveryFilter(value || ''))
    );
  }

  private _filter(value: string): string[] {
    const filterValue = value.toLowerCase();

    return this.options.filter(option =>
      option.toLowerCase().includes(filterValue)
    );
  }

  private _deliveryFilter(value: string): string[] {
    const filterValue = value.toLowerCase();

    return this.deliveryOptions.filter(option =>
      option.toLowerCase().includes(filterValue)
    );
  }

  // filteredDeliveryOptions!: Observable<string[]>;
  availabilityResponse: any = null;

  loading = false;
  availabilityLoading = false;

  radiusKm: any = null;
  errorMessage = '';

  currentPage = 1;
  pageSize = 10;
  totalPages = 1;
  totalRecords = 0;

  sortBy = '';
  sortOrder: 'ASC' | 'DESC' | '' = '';

  allowedSortColumns: string[] = [
    'id',
    'batchId',
    'name',
    'districtName',
    'coordinates',
    'seller_person_count',
  ];

  columnLabels: Record<string, string> = {
  id: 'Sl No.',
  batchId: 'Batch ID',
  name: 'Delivery Name',
  districtName: 'District',
  coordinates: 'Coordinates',
  sellerPersonCount: 'SP Count',
  actions: 'Actions'
};

  filters = {
    deliverName: '',
    districtName: [] as string[],
    sellerPersonCountOperator: '',  
    sellerPersonCountValue: null,
  };

  countOperators = [
    { label: 'Greater Than', value: '>' },
    { label: 'Less Than', value: '<' },
    { label: 'Equal To', value: '=' },
  ];

  ngOnInit(): void {
    this.route.params.subscribe((params) => {
      this.batchId = Number(params['id']);
      this.currentPage = 1;
      this.fetchRecords();
    });
  }

  fetchRecords(): void {
    this.loading = true;
    this.errorMessage = '';

    this.apiService
      .getBatchRecords(
        this.batchId,
        this.currentPage,
        this.pageSize,
        this.filters,
        this.sortBy,
        this.sortOrder
      )
      .subscribe({
        next: (response) => {
          const data = Array.isArray(response?.data?.records)
  ? response.data.records
  : [];

          this.records = data.map((item: any) => ({
  ...item,
  batchId: item.batch_id,
  districtName: item.district_name,
  sellerPersonCount: item.seller_person_count,
}));

          this.options = [
  ...new Set(
    this.records.map(record => record.districtName).filter(Boolean)
  )
];

          this.deliveryOptions = [
            ...new Set(
              this.records.map(record => record.name).filter(Boolean)
            )
          ];

          this.recordColumns = [
            'id',
            'batchId',
            'name',
            'districtName',
            'coordinates',
            'actions',
            'sellerPersonCount',

          ];

          const pagination = response?.data?.pagination;

if (pagination) {
  this.currentPage = pagination.page;
  this.pageSize = pagination.limit;
  this.totalRecords = pagination.total;
  this.totalPages = Math.ceil(
    pagination.total / pagination.limit
  );
}


          //   if (sort) {
          //   this.sortBy = sort.sortBy;
          //   this.sortOrder = sort.sortOrder;
          // }

          this.allowedSortColumns = [
            'id',
            'batchId',
            'name',
            'districtName',
            'coordinates',
            'sellerPersonCount',
          ];

          this.loading = false;
          this.cdr.detectChanges();
        }

        // error: (error) => {
        //   console.error(error);
        //   this.errorMessage = 'Failed to load batch records';
        //   this.loading = false;
        //   this.cdr.detectChanges();
        // },
      });
  }

  applyFilters(): void {

    this.currentPage = 1;

    console.log('FILTERS =>', this.filters);

    this.fetchRecords();
  }

  isAllDistrictsSelected(): boolean {
    return this.options.length > 0 &&
      this.filters.districtName.length === this.options.length;
  }

  onDistrictSelectionChange(event: any): void {
    const selected = event.value as string[];

    const clickedSelectAll =
      selected.includes(this.ALL_DISTRICTS_OPTION);

    if (clickedSelectAll) {

      // If everything already selected → deselect all
      if (this.isAllDistrictsSelected()) {
        this.filters.districtName = [];
      }

      // Otherwise select all
      else {
        this.filters.districtName = [...this.options];
      }

      return;
    }

    // Normal individual selection
    this.filters.districtName = selected.filter(
      item => item !== this.ALL_DISTRICTS_OPTION
    );
  }

  removeDistrict(district: string): void {
    this.filters.districtName = this.filters.districtName.filter(
      selected => selected !== district
    );
  }

  clearFilters(): void {

    this.filters.deliverName = '';
    this.filters.districtName = [];
    this.filters.sellerPersonCountOperator = '';
    this.filters.sellerPersonCountValue = null;

    this.deliveryControl.setValue('');

    this.currentPage = 1;

    this.fetchRecords();
  }

  onPageChange(event: PageEvent): void {
    this.currentPage = event.page;
    this.fetchRecords();
  }

  onPageSizeChange(size: number): void {
    this.pageSize = size;
    this.currentPage = 1;
    this.fetchRecords();
  }

  onSortChange(event: SortEvent): void {
    this.sortBy = event.sortBy;
    this.sortOrder = event.sortOrder?.toUpperCase() as 'ASC' | 'DESC' | '';

    this.currentPage = 1;

    console.log('SORT FROM TABLE =>', event);
    console.log('SORT STORED IN COMPONENT =>', this.sortBy, this.sortOrder);

    this.fetchRecords();
  }

  goBack(): void {
    this.router.navigate(['/batches']);
  }

  checkAvailability(): void {
    this.availabilityLoading = true;

    this.apiService
      .calculateBatchAvailability(this.batchId, Number(this.radiusKm))
      .subscribe({
        next: response => {
          this.availabilityResponse = response?.data || response;
          this.availabilityLoading = false;
          this.fetchRecords();
          this.cdr.detectChanges();
        },

        error: error => {
          console.error(error);
          this.errorMessage = 'Failed to calculate availability';
          this.availabilityLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  onRowButtonClick(item: any): void {
    console.log('Action button clicked for:', item);
    // Add logic here to open a modal, navigate, etc.
  }
  openRecordDetails(record: any): void {
    this.selectedRecord = record;
    this.drawerOpened = true;
    this.cdr.detectChanges();
  }

  closeRecordDetails(): void {
    this.drawerOpened = false;
    this.selectedRecord = null;
    this.cdr.detectChanges();
  }

  openSpDetails(record: any): void {
    this.selectedSpRecord = record;
    this.spDrawerOpened = true;
    this.spLoading = true;
    this.spErrorMessage = '';
    this.spRecords = [];

    this.apiService.getRecordSps(this.batchId, record.id, this.radiusKm).subscribe({
  next: (res: any) => {
    this.spRecords = Array.isArray(res?.data?.records)
      ? res.data.records
      : [];

    this.spLoading = false;
    this.cdr.detectChanges();
  },
  error: (err: any) => {
    console.error(err);
    this.spErrorMessage = 'Failed to load SP details';
    this.spLoading = false;
    this.cdr.detectChanges();
  },
});
  }

  closeSpDetails(): void {
    this.spDrawerOpened = false;
    this.selectedSpRecord = null;
    this.spRecords = [];
  }
}