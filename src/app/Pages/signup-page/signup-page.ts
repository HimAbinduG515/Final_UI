

import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../../services/api';
import { ZardCardComponent } from '@/shared/components/card/card.component';
import { ZardButtonComponent } from '@/shared/components/button';

@Component({
  selector: 'app-signup-page',
    standalone: true,
  imports: [CommonModule, FormsModule, ZardCardComponent, ZardButtonComponent],
  templateUrl: './signup-page.html',
  styleUrl: './signup-page.css',
})
export class SignupComponent {
  name = '';
  email = '';
  password = '';
  showPassword = false; 

  loading = false;
  errorMessage = '';

  constructor(
    private apiService: ApiService,
    private router: Router
  ) {}

  signup(): void {
    this.loading = true;
    this.errorMessage = '';

    const body = {
      name: this.name,
      email: this.email,
      password: this.password,
    };

    this.apiService.signup(body).subscribe({
      next: () => {
        this.loading = false;

        alert('Signup successful');

        this.router.navigate(['/login']);
      },

      error: (err) => {
        console.log(err);

        this.errorMessage =
          err?.error?.message ||
          'Signup failed';

        this.loading = false;
      },
    });
  }

  goToLogin(): void {
    this.router.navigate(['/login-page']);
  }
}