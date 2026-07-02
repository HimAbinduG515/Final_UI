import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-status-pill',
  standalone: true,
  imports: [CommonModule],
 template: `
  <span class="status-pill" [ngClass]="statusClass">

    <span class="status-dot" [ngClass]="dotClass"></span>

    {{ label }}
  </span>
`,
  styles: [`
  .status-pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 12px;
    border-radius: 100px;
    font-size: 0.75rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.025em;
  }

  .status-dot {
    width: 8px;
    height: 8px;
    border-radius: 9999px;
  }

  .dot-active {
    background-color: #16a34a;
  }

  .dot-pending {
    background-color: #eab308;
  }

  .dot-inactive {
    background-color: #64748b;
  }

  .dot-error {
    background-color: #dc2626;
  }

  .status-active {
    background-color: #dcfce7;
    color: #166534;
  }

  .status-pending {
    background-color: #fef9c3;
    color: #854d0e;
  }

  .status-inactive {
    background-color: #f1f5f9;
    color: #475569;
  }

  .status-error {
    background-color: #fef2f2;
    color: #991b1b;
  }
`]
})
export class StatusPillComponent {
  @Input() label = '';
  @Input() type: 'active' | 'pending' | 'inactive' | 'error' = 'inactive';

  get statusClass(): string {
    return `status-${this.type}`;
  }
  get dotClass(): string {
  return `dot-${this.type}`;
}
}
