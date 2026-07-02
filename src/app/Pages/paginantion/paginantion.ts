import { Component, Input, Output, EventEmitter, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-paginantion',
    standalone: true,

  imports: [
    CommonModule
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './paginantion.html',
  styleUrl: './paginantion.css',
})
export class Paginantion {

  @Input() activePage = 1;
  @Input() totalPages = 1;
  @Input() totalCount = 0;
  @Input() pageSize = 10;
  @Input() pageSizeOptions: number[] = [5, 10, 25, 50];
  @Input() startIndex = 0;
  @Input() endIndex = 0;

  @Output() pageChange = new EventEmitter<number>();
  @Output() pageSizeChange = new EventEmitter<number>();

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages && page !== this.activePage) {
      this.pageChange.emit(page);
    }
  }

  onPageSizeChangeRaw(value: string | string[]): void {
    const size = Number(Array.isArray(value) ? value[0] : value);
    this.pageSizeChange.emit(size);
  }
  get totalPagesArray(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  previousPage(): void {
    this.goToPage(this.activePage - 1);
  }

  nextPage(): void {
    this.goToPage(this.activePage + 1);
  }
}
