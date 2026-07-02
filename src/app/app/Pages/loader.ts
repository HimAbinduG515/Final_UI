import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgxSpinnerModule } from 'ngx-spinner';

@Component({
  selector: 'app-loader',
  standalone: true,
  imports: [
    CommonModule,
    NgxSpinnerModule
  ],
  template: `
    <div class="loader-box">
      <ngx-spinner
        bdColor="transparent"
        size="medium"
        color="#25eb4d"
        type="ball-spin"
        [fullScreen]="false"
      >
        <p class="loader-text">{{ message }}</p>
      </ngx-spinner>
    </div>
  `,
  styles: [`
    .loader-box {
      position: relative;
      width: 120px;
      height: 120px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .loader-text {
      color: #64748b;
      font-size: 14px;
      font-weight: 500;
      margin-top: 12px;
    }
  `]
})
export class LoaderComponent {
  @Input() message = 'Loading...';
}