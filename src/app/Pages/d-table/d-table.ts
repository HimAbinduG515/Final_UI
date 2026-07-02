

import {
  Component,
  Input,
  Output,
  EventEmitter,
  ContentChild,
  TemplateRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { PaginationComponent } from '../../shared/components/ui/pagination/pagination';
import { LoaderComponent } from '../../shared/components/ui/loader/loader';
import { AppDrawerComponent } from '../../shared/components/app-drawer-sidebar/sidebar-menu.component';
import {
  ZardTableComponent,
  ZardTableHeaderComponent,
  ZardTableBodyComponent,
  ZardTableRowComponent,
  ZardTableHeadComponent,
  ZardTableCellComponent,
} from '../../shared/components/table/table.component';


export interface SortEvent {
  sortBy: string;
  sortOrder: 'ASC' | 'DESC' | '';
}

export interface PageEvent {
  page: number;
}

@Component({
  selector: 'app-dynamic-table',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    PaginationComponent,
    ZardTableComponent,
    ZardTableHeaderComponent,
    ZardTableBodyComponent,
    ZardTableRowComponent,
    ZardTableHeadComponent,
    ZardTableCellComponent,
    LoaderComponent,
    AppDrawerComponent,
  ],
  templateUrl: './d-table.html',
  styleUrls: ['./d-table.css'],
})
export class DynamicTable {
  @Input() isLoading = false;
  drawerOpened = false;
  openDrawer() {
    this.drawerOpened = true;
  }
  
  @Input() data: any[] = [];

  @Input() columns: string[] = [];

  @Input() columnLabels: Record<string, string> = {};

  @Input() clickableRows = false;

  @Input() pageSize = 10;

  @Input() serverSide = false;

  @Input() currentPageServer = 1;

  @Input() totalPagesServer = 1;

  @Input() totalItemsServer = 0;

  // NEUTRAL SORTING
  @Input() sortBy = '';

  @Input()
  sortOrder: 'ASC' | 'DESC' | '' = '';

  @Input()
  pageSizeOptions: number[] = [10, 25, 50, 100];

  @Input()
  sortableColumns: string[] = [];

  @Output()
  rowClick = new EventEmitter<any>();

  @Output()
  actionClick = new EventEmitter<{
    action: string;
    item: any;
  }>();

  @Output()
  pageChange = new EventEmitter<PageEvent>();

  @Output()
  sortChange = new EventEmitter<SortEvent>();

  @Output()
  pageSizeChange = new EventEmitter<number>();

  @ContentChild('cellTemplate')
  cellTemplate?: TemplateRef<any>;

  currentPage = 1;

  get totalPages(): number {
    if (this.serverSide) {
      return this.totalPagesServer;
    }

    return Math.ceil(
      this.data.length / this.pageSize,
    );
  }

  get activePage(): number {
    return this.serverSide
      ? this.currentPageServer
      : this.currentPage;
  }

  get paginatedData(): any[] {
    if (this.serverSide) {
      return this.data;
    }

    const start =
      (this.currentPage - 1) * this.pageSize;

    return this.data.slice(
      start,
      start + this.pageSize,
    );
  }

  get startIndex(): number {
    if (this.totalCount === 0) {
      return 0;
    }

    if (this.serverSide) {
      return (
        (this.currentPageServer - 1) *
          this.pageSize +
        1
      );
    }

    return (
      (this.currentPage - 1) *
        this.pageSize +
      1
    );
  }

  get endIndex(): number {
    if (this.serverSide) {
      return Math.min(
        this.currentPageServer *
          this.pageSize,
        this.totalItemsServer,
      );
    }

    return Math.min(
      this.currentPage * this.pageSize,
      this.data.length,
    );
  }

  get totalCount(): number {
    return this.serverSide
      ? this.totalItemsServer
      : this.data.length;
  }

  formatHeader(col: string): string {
    if (this.columnLabels[col]) {
      return this.columnLabels[col];
    }

    return col
      .replace(/_/g, ' ')
      .replace(
        /([a-z])([A-Z])/g,
        '$1 $2',
      )
      .trim();
  }

  isSortable(col: string): boolean {
    if (!this.serverSide) {
      return false;
    }

    if (col === 'actions') {
      return false;
    }

    return this.sortableColumns.includes(
      col,
    );
  }

  getSortIcon(col: string): string {
    if (!this.isSortable(col)) {
      return '';
    }

    if (
      this.sortBy !== col ||
      !this.sortOrder
    ) {
      return '↕';
    }

    // ASC
    if (this.sortOrder === 'ASC') {
      return '↑';
    }

    // DESC
    return '↓';
  }

  onHeaderClick(col: string): void {
    // Debug: log column click and current sort state
    console.log('DynamicTable header clicked →', { column: col, currentSortBy: this.sortBy, currentSortOrder: this.sortOrder });
    if (!this.isSortable(col)) {
      return;
    }

    let newSortBy = col;

    let newOrder:
      | 'ASC'
      | 'DESC'
      | '' = 'ASC';

    if (this.sortBy !== col) {
      newOrder = 'ASC';
    }

    else if (
      this.sortOrder === 'ASC'
    ) {
      newOrder = 'DESC';
    }

    else if (
      this.sortOrder === 'DESC'
    ) {
      newOrder = '';
      newSortBy = '';
    }

    else {
      newOrder = 'ASC';
    }

    const payload = { sortBy: newSortBy, sortOrder: newOrder };
    console.log('DynamicTable emitting sortChange →', payload);
    this.sortChange.emit(payload);
  }



  onPageChange(page: number): void {
    if (this.serverSide) {
      this.pageChange.emit({ page });
    } else {
      this.currentPage = page;
    }
  }

  onPageSizeChange(size: number): void {
    this.pageSize = size;
    // Reset to first page when sorting changes
    this.currentPage = 1;
    

    if (this.serverSide) {
      this.pageChange.emit({
        page: 1,
      });
    }

    this.pageSizeChange.emit(size);
  }

  onRowClick(item: any): void {
    if (this.clickableRows) {
      this.rowClick.emit(item);
    }
  }
}