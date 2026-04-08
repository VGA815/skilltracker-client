import { Injectable, computed, signal } from '@angular/core';

interface JwtClaims {
  sub: string;
  email: string;
  exp: number;
  iat: number;
}

const STORAGE_KEY = 'skilltracker_jwt';

@Injectable({ providedIn: 'root' })
export class TokenStorageService {
  private readonly _token = signal<string | null>(null);

  readonly token = this._token.asReadonly();

  readonly claims = computed<JwtClaims | null>(() => {
    const t = this._token();
    return t ? this.decodeToken(t) : null;
  });

  readonly isAuthenticated = computed(() => {
    const t = this._token();
    if (!t) return false;
    const claims = this.decodeToken(t);
    if (!claims) return false;
    return claims.exp * 1000 > Date.now();
  });

  constructor() {
    // Restore token from localStorage on startup
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const claims = this.decodeToken(stored);
      if (claims && claims.exp * 1000 > Date.now()) {
        this._token.set(stored);
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
  }

  setToken(token: string): void {
    this._token.set(token);
    localStorage.setItem(STORAGE_KEY, token);
  }

  clear(): void {
    this._token.set(null);
    localStorage.removeItem(STORAGE_KEY);
  }

  private decodeToken(token: string): JwtClaims | null {
    try {
      const payload = token.split('.')[1];
      const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
      return JSON.parse(decoded);
    } catch {
      return null;
    }
  }
}
