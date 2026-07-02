import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-loader',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="loader-container">
      <div class="spinner"></div>
      <p >{{ message }}</p>
    </div>
  `,
  styles: [`
    .loader-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 40px;
      width: 100%;
    }
    .spinner {
      width: 70px;
      height: 70px;
      border: 3px solid #f3f3f3;
      border-top: 3px solid #4f46e5;
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin-bottom: 16px;
    }
    p {
      color: #64748b;
      font-size: 0.875rem;
      font-weight: 500;
    }
  `]
})
export class LoaderComponent {
  @Input() message = 'Loading...';
}
