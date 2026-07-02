import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-error-box',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="error-container">
      <div class="error-icon"></div>
      <div class="error-content">
        <h4 *ngIf="title">{{ title }}</h4>
        <p>{{ message }}</p>
      </div>
    </div>
  `,
  styles: [`
    .error-container {
      display: flex;
      gap: 16px;
      padding: 16px 24px;
      background-color: #fef2f2;
      border: 1px solid #fee2e2;
      border-radius: 12px;
      color: #991b1b;
      margin: 16px 0;
      width: 100%;
    }
    .error-icon {
      font-size: 1.5rem;
    }
    .error-content h4 {
      margin: 0 0 4px 0;
      font-size: 0.9375rem;
      font-weight: 700;
    }
    .error-content p {
      margin: 0;
      font-size: 0.875rem;
      line-height: 1.5;
    }
  `]
})
export class ErrorBoxComponent {
  @Input() title = 'Error';
  @Input() message = 'Something went wrong. Please try again.';
}
