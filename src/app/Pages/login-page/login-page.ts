import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../../services/api';
import { ZardCardComponent } from '../../shared/components/card/card.component';
import { ZardButtonComponent } from '../../shared/components/button';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [CommonModule, FormsModule, ZardCardComponent, ZardButtonComponent],
  templateUrl: './login-page.html',
  styleUrl: './login-page.css',
})
export class LoginPage {

   password = '';
  showPassword = false; 
  email = '';
  // password = '';

  loading = false;
  errorMessage = '';

  constructor(
    private apiService: ApiService,
    private router: Router
  ) {}

  login(): void {
    this.loading = true;
    this.errorMessage = '';

    const body = {
      email: this.email,
      password: this.password,
    };

    this.apiService.login(body).subscribe({
   next: (res) => {
  console.log('LOGIN RESPONSE:', res);

  const token = res.data?.accessToken || res.data?.token;

  if (token) {
    this.apiService.saveToken(token);

    // ⭐ ADD THIS LINE
    this.apiService.saveUser(res.data.user);

    this.router.navigate(['/batches']);
  } else {
    this.errorMessage = 'Token not received';
  }

  this.loading = false;
},

      error: (err) => {
        console.log(err);

        this.errorMessage =
          err?.error?.message ||
          'Login failed';

        this.loading = false;
      },
    }); 
  }

  goToSignup(): void {
    this.router.navigate(['/signup-page']);
  }
}
