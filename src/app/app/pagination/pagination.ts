import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ZardPaginationComponent } from '@/shared/components/pagination/pagination.component';
import { ZardSelectComponent } from '@/shared/components/select/select.component';
import { ZardSelectItemComponent } from '@/shared/components/select/select-item.component';
import { ZardButtonComponent } from '@/shared/components/button';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [
    CommonModule,
    ZardSelectComponent,
    ZardButtonComponent,
    ZardSelectItemComponent,
    // ZardPaginationComponent,
  ],
  templateUrl: './pagination.html',
  styleUrl: './pagination.css'
})
export class PaginationComponent {
  @Input() activePage = 1;
  @Input() totalPages = 1;
  @Input() totalCount = 0;
  @Input() pageSize = 10;
  @Input() pageSizeOptions: number[] = [10, 25, 50, 100];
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
