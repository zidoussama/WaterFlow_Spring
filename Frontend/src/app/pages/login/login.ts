import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import axios from 'axios';
import { AuthService } from '../../core/services/auth.service';

type AuthMode = 'login' | 'register';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly mode = signal<AuthMode>('login');
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly success = signal<string | null>(null);

  protected email = '';
  protected password = '';
  protected username = '';
  protected firstName = '';
  protected lastName = '';

  protected switchMode(): void {
    this.mode.update((mode) => mode === 'login' ? 'register' : 'login');
    this.error.set(null);
    this.success.set(null);
  }

  protected async submit(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    this.success.set(null);

    try {
      if (this.mode() === 'login') {
        await this.authService.login(this.email.trim(), this.password);
        await this.router.navigateByUrl('/dashboard');
      } else {
        await this.authService.register({
          username: this.username.trim(),
          email: this.email.trim(),
          password: this.password,
          firstName: this.firstName.trim(),
          lastName: this.lastName.trim(),
        });
        this.mode.set('login');
        this.password = '';
        this.success.set('Your account was created. Sign in with your new credentials.');
      }
    } catch (error: unknown) {
      this.error.set(this.getErrorMessage(error));
    } finally {
      this.loading.set(false);
    }
  }

  private getErrorMessage(error: unknown): string {
    if (axios.isAxiosError(error)) {
      const response = error.response?.data as unknown;
      if (typeof response === 'string') return response;
      if (typeof response === 'object' && response !== null) {
        if ('message' in response && typeof response.message === 'string') return response.message;
        if ('detail' in response && typeof response.detail === 'string') return response.detail;
      }
      return error.message || 'The request could not be completed.';
    }

    return error instanceof Error ? error.message : 'The request could not be completed.';
  }
}
