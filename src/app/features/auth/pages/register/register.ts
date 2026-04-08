import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { ApiError, RegisterRequest } from '../../../../shared/models';
import { AuthService } from '../../../../core/auth/services/auth.service';

@Component({
  selector: 'app-register',
  imports: [FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.scss',
})
export class Register {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  firstName = '';
  lastName = '';
  email = '';
  password = '';
  inviteCode = '';
  isLoading = signal(false);
  error = signal<string | null>(null);

  async onSubmit(): Promise<void> {
    this.isLoading.set(true);
    this.error.set(null);

    try {
      const request: RegisterRequest = {
        email: this.email,
        username: `${this.firstName}.${this.lastName}`.toLowerCase(),
        password: this.password,
        first_name: this.firstName,
        last_name: this.lastName,
      };
      await this.authService.register(request);
      this.router.navigate(['/auth/login']);
    } catch (err: unknown) {
      const apiError = err as ApiError;
      this.error.set(apiError?.detail ?? 'Registration failed. Please try again.');
    } finally {
      this.isLoading.set(false);
    }
  }
}
