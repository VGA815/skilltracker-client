import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { ApiError } from '../../../../shared/models';
import { AuthService } from '../../../../core/auth/services/auth.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  email = '';
  password = '';
  isLoading = signal(false);
  error = signal<string | null>(null);

  async onSubmit(): Promise<void> {
    this.isLoading.set(true);
    this.error.set(null);

    try {
      await this.authService.login(this.email, this.password);
      const user = this.authService.currentUser();
      if (!user?.organizationId) {
        this.router.navigate(['/onboarding']);
      } else if (user.role === 'Manager') {
        this.router.navigate(['/manager/dashboard']);
      } else {
        this.router.navigate(['/employee/dashboard']);
      }
    } catch (err: unknown) {
      const apiError = err as ApiError;
      this.error.set(apiError?.detail ?? 'Login failed. Please try again.');
    } finally {
      this.isLoading.set(false);
    }
  }
}
