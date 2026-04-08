# SkillTracker — Архитектура фронтенда

> Angular 17+ · Standalone Components · SCSS · Signals · NgRx SignalStore

---

## 1. Стек технологий

| Категория | Технология | Обоснование |
|---|---|---|
| Фреймворк | Angular 17+ (standalone) | Строгая типизация, DI, зрелый CLI |
| Стилизация | SCSS + CSS Custom Properties | Токены из Figma UI Kit, BEM-именование |
| State management | NgRx SignalStore | Легковесный, на Signals, без boilerplate Redux |
| HTTP | HttpClient + interceptors | JWT attach, refresh, error handling |
| Роутинг | Angular Router + guards | RBAC-гварды по ролям (Admin/Manager/Employee) |
| Формы | Reactive Forms + валидация | Типизированные формы, кастомные валидаторы |
| Real-time | Centrifugo (centrifuge-ts) | WebSocket-уведомления от бэкенда |
| Шрифты | DM Sans, Inter | Из Figma UI Kit |
| Иконки | Lucide Icons (angular-lucide) | Лёгкие SVG-иконки |
| HTTP-кеш | ETag / stale-while-revalidate | Совместимость с Redis-кешем бэкенда |
| Сборка | Angular CLI + esbuild | Быстрая dev/prod сборка |
| Docker | nginx:alpine | SPA-раздача + reverse proxy к API |

---

## 2. Структура проекта

```
src/
├── app/
│   ├── core/                          # Singleton-сервисы, инфраструктура
│   │   ├── auth/
│   │   │   ├── services/
│   │   │   │   ├── auth.service.ts           # login, register, logout, refresh
│   │   │   │   └── token-storage.service.ts  # JWT в памяти (не localStorage)
│   │   │   ├── interceptors/
│   │   │   │   ├── auth.interceptor.ts       # Authorization header
│   │   │   │   └── error.interceptor.ts      # 401 → refresh, 403 → redirect
│   │   │   ├── guards/
│   │   │   │   ├── auth.guard.ts             # isAuthenticated
│   │   │   │   └── role.guard.ts             # hasRole(Admin|Manager|Employee)
│   │   │   └── models/
│   │   │       ├── user.model.ts
│   │   │       └── auth-response.model.ts
│   │   │
│   │   ├── api/
│   │   │   ├── api-client.service.ts         # Базовый HTTP-клиент (baseUrl, headers)
│   │   │   ├── organizations.api.ts          # CRUD организаций
│   │   │   ├── users.api.ts                  # Пользователи, invite tokens
│   │   │   ├── development-plans.api.ts      # Планы развития
│   │   │   ├── goals.api.ts                  # Цели
│   │   │   ├── tasks.api.ts                  # Задачи
│   │   │   ├── comments.api.ts               # Комментарии
│   │   │   └── files.api.ts                  # Загрузка/скачивание файлов (MinIO)
│   │   │
│   │   ├── notifications/
│   │   │   ├── centrifugo.service.ts         # WebSocket-подключение к Centrifugo
│   │   │   └── notification.store.ts         # SignalStore для уведомлений
│   │   │
│   │   └── services/
│   │       ├── theme.service.ts              # Тема (dark by default)
│   │       └── breakpoint.service.ts         # Responsive breakpoints
│   │
│   ├── shared/                        # Переиспользуемые компоненты и утилиты
│   │   ├── components/
│   │   │   ├── button/
│   │   │   │   ├── button.component.ts
│   │   │   │   └── button.component.scss
│   │   │   ├── badge/
│   │   │   ├── card/
│   │   │   ├── sidebar/
│   │   │   ├── topbar/
│   │   │   ├── avatar/
│   │   │   ├── modal/
│   │   │   ├── toast/
│   │   │   ├── progress-bar/
│   │   │   ├── status-indicator/             # NotStarted/InProgress/Completed/Overdue
│   │   │   ├── empty-state/
│   │   │   ├── confirm-dialog/
│   │   │   ├── search-input/
│   │   │   ├── pagination/
│   │   │   └── skeleton-loader/
│   │   │
│   │   ├── directives/
│   │   │   ├── click-outside.directive.ts
│   │   │   └── autofocus.directive.ts
│   │   │
│   │   ├── pipes/
│   │   │   ├── relative-time.pipe.ts         # "2 часа назад"
│   │   │   ├── truncate.pipe.ts
│   │   │   └── plan-status.pipe.ts           # Draft → "Черновик"
│   │   │
│   │   └── models/
│   │       ├── pagination.model.ts
│   │       ├── api-error.model.ts            # Маппинг Error/ErrorType из SharedKernel
│   │       └── result.model.ts               # Result<T> обёртка
│   │
│   ├── features/                      # Ленивые feature-модули
│   │   ├── auth/
│   │   │   ├── pages/
│   │   │   │   ├── login/
│   │   │   │   ├── register/
│   │   │   │   └── accept-invite/            # Регистрация по InviteToken
│   │   │   ├── auth.routes.ts
│   │   │   └── auth.store.ts                 # SignalStore: user, isLoading, error
│   │   │
│   │   ├── admin/
│   │   │   ├── pages/
│   │   │   │   ├── dashboard/                # Общая статистика организации
│   │   │   │   ├── users-management/         # CRUD пользователей, invite tokens
│   │   │   │   └── organization-settings/    # Настройки организации
│   │   │   ├── admin.routes.ts
│   │   │   └── stores/
│   │   │       ├── admin-users.store.ts
│   │   │       └── admin-org.store.ts
│   │   │
│   │   ├── manager/
│   │   │   ├── pages/
│   │   │   │   ├── dashboard/                # KPI, прогресс подчинённых
│   │   │   │   ├── employees-list/           # Список сотрудников менеджера
│   │   │   │   └── employee-detail/          # Планы/цели/задачи конкретного сотрудника
│   │   │   ├── components/
│   │   │   │   ├── plan-card/
│   │   │   │   ├── goal-form/
│   │   │   │   ├── task-form/
│   │   │   │   └── progress-overview/
│   │   │   ├── manager.routes.ts
│   │   │   └── stores/
│   │   │       ├── manager-dashboard.store.ts
│   │   │       └── manager-employees.store.ts
│   │   │
│   │   └── employee/
│   │       ├── pages/
│   │       │   ├── dashboard/                # Мои планы, прогресс
│   │       │   ├── plan-detail/              # Цели и задачи плана
│   │       │   └── task-detail/              # Детали задачи + комментарии
│   │       ├── components/
│   │       │   ├── task-card/
│   │       │   ├── comment-thread/
│   │       │   └── my-progress/
│   │       ├── employee.routes.ts
│   │       └── stores/
│   │           ├── employee-plans.store.ts
│   │           └── employee-tasks.store.ts
│   │
│   ├── layouts/                       # Layout-обёртки
│   │   ├── auth-layout/                      # Центрированная форма, без sidebar
│   │   │   ├── auth-layout.component.ts
│   │   │   └── auth-layout.component.scss
│   │   └── dashboard-layout/                 # Sidebar 240px + контент
│   │       ├── dashboard-layout.component.ts
│   │       └── dashboard-layout.component.scss
│   │
│   ├── app.component.ts
│   ├── app.config.ts                  # provideRouter, provideHttpClient, etc.
│   └── app.routes.ts                  # Корневые маршруты с lazy loading
│
├── styles/                            # Глобальные SCSS
│   ├── _variables.scss                # CSS Custom Properties (из Figma)
│   ├── _typography.scss               # Шрифты, размеры, line-height
│   ├── _mixins.scss                   # Responsive, truncate, flex-center
│   ├── _animations.scss               # pulse, fadeIn
│   ├── _reset.scss                    # Нормализация
│   ├── _components.scss               # Глобальные базовые стили компонентов
│   └── styles.scss                    # Точка входа (@use всех partials)
│
├── assets/
│   ├── fonts/                         # DM Sans, Inter (self-hosted)
│   └── images/
│       └── logo.svg
│
├── environments/
│   ├── environment.ts                 # apiUrl, centrifugoUrl, production: false
│   └── environment.prod.ts
│
└── index.html
```

---

## 3. Роутинг и RBAC

```typescript
// app.routes.ts
export const routes: Routes = [
  {
    path: '',
    redirectTo: 'auth/login',
    pathMatch: 'full'
  },
  {
    path: 'auth',
    component: AuthLayoutComponent,
    children: [
      {
        path: '',
        loadChildren: () => import('./features/auth/auth.routes')
          .then(m => m.AUTH_ROUTES)
      }
    ]
  },
  {
    path: 'admin',
    component: DashboardLayoutComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Admin'] },
    children: [
      {
        path: '',
        loadChildren: () => import('./features/admin/admin.routes')
          .then(m => m.ADMIN_ROUTES)
      }
    ]
  },
  {
    path: 'manager',
    component: DashboardLayoutComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Manager'] },
    children: [
      {
        path: '',
        loadChildren: () => import('./features/manager/manager.routes')
          .then(m => m.MANAGER_ROUTES)
      }
    ]
  },
  {
    path: 'employee',
    component: DashboardLayoutComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Employee'] },
    children: [
      {
        path: '',
        loadChildren: () => import('./features/employee/employee.routes')
          .then(m => m.EMPLOYEE_ROUTES)
      }
    ]
  },
  { path: '**', redirectTo: 'auth/login' }
];
```

Гварды — функциональные (Angular 17 стиль):

```typescript
// role.guard.ts
export const roleGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const requiredRoles = route.data['roles'] as string[];
  const userRole = authService.currentUser()?.role;

  if (userRole && requiredRoles.includes(userRole)) {
    return true;
  }
  return router.createUrlTree(['/auth/login']);
};
```

---

## 4. State Management — NgRx SignalStore

Один store на feature-домен, без глобального редьюсера:

```typescript
// features/employee/stores/employee-plans.store.ts
export const EmployeePlansStore = signalStore(
  { providedIn: 'root' },

  withState<EmployeePlansState>({
    plans: [],
    selectedPlan: null,
    isLoading: false,
    error: null,
    filter: { status: null, search: '' }
  }),

  withComputed((store) => ({
    activePlans: computed(() =>
      store.plans().filter(p => p.status === 'Active')
    ),
    completionRate: computed(() => {
      const plans = store.plans();
      if (!plans.length) return 0;
      const completed = plans.filter(p => p.status === 'Archived').length;
      return Math.round((completed / plans.length) * 100);
    })
  })),

  withMethods((store, plansApi = inject(DevelopmentPlansApi)) => ({
    async loadPlans() {
      patchState(store, { isLoading: true, error: null });
      try {
        const result = await firstValueFrom(plansApi.getMyPlans());
        patchState(store, { plans: result.value, isLoading: false });
      } catch (err) {
        patchState(store, { error: mapApiError(err), isLoading: false });
      }
    },
    setFilter(filter: Partial<PlansFilter>) {
      patchState(store, (s) => ({ filter: { ...s.filter, ...filter } }));
    }
  }))
);
```

---

## 5. API-слой

Тонкие API-сервисы — один к одному с контроллерами бэкенда:

```typescript
// core/api/development-plans.api.ts
@Injectable({ providedIn: 'root' })
export class DevelopmentPlansApi {
  private http = inject(ApiClientService);

  getMyPlans(params?: PlanFilterParams) {
    return this.http.get<Result<DevelopmentPlan[]>>('/development-plans', { params });
  }

  getById(id: string) {
    return this.http.get<Result<DevelopmentPlanDetail>>(`/development-plans/${id}`);
  }

  create(command: CreatePlanCommand) {
    return this.http.post<Result<string>>('/development-plans', command);
  }

  activate(id: string) {
    return this.http.patch<Result<void>>(`/development-plans/${id}/activate`);
  }

  archive(id: string) {
    return this.http.patch<Result<void>>(`/development-plans/${id}/archive`);
  }
}
```

`ApiClientService` — обёртка над `HttpClient` с `baseUrl` из `environment`:

```typescript
@Injectable({ providedIn: 'root' })
export class ApiClientService {
  private http = inject(HttpClient);
  private baseUrl = environment.apiUrl; // http://localhost:5000/api

  get<T>(path: string, options?: HttpOptions) {
    return this.http.get<T>(`${this.baseUrl}${path}`, options);
  }
  // post, put, patch, delete...
}
```

---

## 6. JWT и перехватчики

```typescript
// auth.interceptor.ts — функциональный стиль
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const tokenStorage = inject(TokenStorageService);
  const token = tokenStorage.accessToken();

  if (token) {
    req = req.clone({
      setHeaders: { Authorization: `Bearer ${token}` }
    });
  }
  return next(req);
};

// error.interceptor.ts
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && !req.url.includes('/auth/refresh')) {
        return authService.refreshToken().pipe(
          switchMap(() => next(req)),  // retry с новым токеном
          catchError(() => {
            authService.logout();
            router.navigate(['/auth/login']);
            return EMPTY;
          })
        );
      }
      if (error.status === 403) {
        router.navigate(['/forbidden']);
      }
      return throwError(() => error);
    })
  );
};
```

Токены хранятся **в памяти** (signal), не в localStorage — защита от XSS:

```typescript
@Injectable({ providedIn: 'root' })
export class TokenStorageService {
  private _accessToken = signal<string | null>(null);
  private _refreshToken = signal<string | null>(null);

  accessToken = this._accessToken.asReadonly();

  setTokens(access: string, refresh: string) {
    this._accessToken.set(access);
    this._refreshToken.set(refresh);
  }

  clear() {
    this._accessToken.set(null);
    this._refreshToken.set(null);
  }
}
```

---

## 7. SCSS-архитектура

### 7.1 Дизайн-токены (из Figma UI Kit)

```scss
// styles/_variables.scss
:root {
  // ── Backgrounds ──
  --bg:        #0d1117;
  --bg2:       #161b22;
  --bg3:       #21262d;

  // ── Borders ──
  --border:    #30363d;

  // ── Text ──
  --text:       #e6edf3;
  --text-muted: #7d8590;
  --text-dim:   #484f58;

  // ── Accent ──
  --accent:      #2f81f7;
  --accent-glow: rgba(47, 129, 247, 0.15);

  // ── Semantic ──
  --success:  #3fb950;
  --warning:  #d29922;
  --danger:   #f85149;
  --purple:   #bc8cff;

  // ── Spacing ──
  --space-xs:  4px;
  --space-sm:  8px;
  --space-md:  16px;
  --space-lg:  24px;
  --space-xl:  32px;
  --space-2xl: 48px;

  // ── Radius ──
  --radius:    6px;

  // ── Typography ──
  --font-body: 'DM Sans', sans-serif;
  --font-data: 'Inter', sans-serif;
  --font-size-xs:   10px;
  --font-size-sm:   12px;
  --font-size-md:   13px;
  --font-size-base: 14px;
  --font-size-lg:   16px;
  --font-size-xl:   20px;
  --font-size-2xl:  24px;
  --line-height:    1.5;

  // ── Layout ──
  --sidebar-width: 240px;
  --topbar-height: 56px;
  --page-gutter:   24px;

  // ── Transitions ──
  --transition: all 0.15s ease;
}
```

### 7.2 Миксины

```scss
// styles/_mixins.scss
@mixin card {
  background: var(--bg2);
  border: 1px solid var(--border);
  border-radius: var(--radius);
}

@mixin badge($color) {
  background: rgba($color, 0.12);
  border: 1px solid rgba($color, 0.25);
  color: $color;
  padding: 2px 8px;
  border-radius: var(--radius);
  font-size: var(--font-size-sm);
  font-family: var(--font-data);
}

@mixin truncate {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@mixin focus-ring {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

// Responsive
@mixin tablet { @media (max-width: 1024px) { @content; } }
@mixin mobile { @media (max-width: 768px)  { @content; } }
```

### 7.3 Анимации

```scss
// styles/_animations.scss
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50%      { opacity: 0.5; }
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(4px); }
  to   { opacity: 1; transform: translateY(0); }
}

.animate-fade-in {
  animation: fadeIn 0.2s ease-out;
}

.animate-pulse {
  animation: pulse 2s ease-in-out infinite;
}
```

---

## 8. Layout-компоненты

### Dashboard Layout (для Admin/Manager/Employee)

```
┌──────────────────────────────────────────────────────┐
│  Topbar (56px, sticky, backdrop-blur)                │
├────────────┬─────────────────────────────────────────┤
│            │                                         │
│  Sidebar   │   <router-outlet />                     │
│  (240px)   │   Content area                          │
│            │   padding: 24px                         │
│  ── Nav    │                                         │
│  ── Links  │                                         │
│  ── User   │                                         │
│            │                                         │
└────────────┴─────────────────────────────────────────┘
```

```scss
// dashboard-layout.component.scss
:host {
  display: grid;
  grid-template-columns: var(--sidebar-width) 1fr;
  grid-template-rows: var(--topbar-height) 1fr;
  min-height: 100vh;
  background: var(--bg);
}

.topbar {
  grid-column: 1 / -1;
  position: sticky;
  top: 0;
  z-index: 100;
  background: rgba(22, 27, 34, 0.85);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--border);
  height: var(--topbar-height);
}

.sidebar {
  background: var(--bg2);
  border-right: 1px solid var(--border);
  padding: var(--space-md) 0;
  overflow-y: auto;
}

.content {
  padding: var(--page-gutter);
  overflow-y: auto;
  animation: fadeIn 0.2s ease-out;
}

@include mobile {
  :host {
    grid-template-columns: 1fr;
  }
  .sidebar {
    display: none; // toggle через бургер
  }
}
```

---

## 9. Centrifugo (Real-time)

```typescript
// core/notifications/centrifugo.service.ts
@Injectable({ providedIn: 'root' })
export class CentrifugoService {
  private centrifuge: Centrifuge | null = null;
  private tokenStorage = inject(TokenStorageService);

  connect() {
    this.centrifuge = new Centrifuge(environment.centrifugoUrl, {
      getToken: () => this.getConnectionToken()
    });

    this.centrifuge.connect();
  }

  subscribe(channel: string): Observable<any> {
    return new Observable(observer => {
      const sub = this.centrifuge!.newSubscription(channel);
      sub.on('publication', (ctx) => observer.next(ctx.data));
      sub.subscribe();
      return () => sub.unsubscribe();
    });
  }

  disconnect() {
    this.centrifuge?.disconnect();
  }

  private async getConnectionToken(): Promise<string> {
    // Запрос к бэкенду за Centrifugo connection token
    return firstValueFrom(
      inject(HttpClient).post<{ token: string }>(
        `${environment.apiUrl}/auth/centrifugo-token`, {}
      ).pipe(map(r => r.token))
    );
  }
}
```

---

## 10. Маршруты по ролям (feature routes)

```typescript
// features/admin/admin.routes.ts
export const ADMIN_ROUTES: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', loadComponent: () =>
      import('./pages/dashboard/dashboard.component')
        .then(c => c.AdminDashboardComponent) },
  { path: 'users', loadComponent: () =>
      import('./pages/users-management/users-management.component')
        .then(c => c.UsersManagementComponent) },
  { path: 'settings', loadComponent: () =>
      import('./pages/organization-settings/organization-settings.component')
        .then(c => c.OrganizationSettingsComponent) },
];

// features/manager/manager.routes.ts
export const MANAGER_ROUTES: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', loadComponent: () =>
      import('./pages/dashboard/dashboard.component')
        .then(c => c.ManagerDashboardComponent) },
  { path: 'employees', loadComponent: () =>
      import('./pages/employees-list/employees-list.component')
        .then(c => c.EmployeesListComponent) },
  { path: 'employees/:id', loadComponent: () =>
      import('./pages/employee-detail/employee-detail.component')
        .then(c => c.EmployeeDetailComponent) },
];

// features/employee/employee.routes.ts
export const EMPLOYEE_ROUTES: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', loadComponent: () =>
      import('./pages/dashboard/dashboard.component')
        .then(c => c.EmployeeDashboardComponent) },
  { path: 'plans/:id', loadComponent: () =>
      import('./pages/plan-detail/plan-detail.component')
        .then(c => c.PlanDetailComponent) },
  { path: 'tasks/:id', loadComponent: () =>
      import('./pages/task-detail/task-detail.component')
        .then(c => c.TaskDetailComponent) },
];
```

---

## 11. Модели (маппинг на бэкенд)

```typescript
// shared/models/result.model.ts
export interface ApiResult<T> {
  isSuccess: boolean;
  value?: T;
  error?: ApiError;
  validationErrors?: ValidationError[];
}

export interface ApiError {
  code: string;
  description: string;
  type: ErrorType;
}

export type ErrorType =
  | 'Validation'
  | 'NotFound'
  | 'Conflict'
  | 'Unauthorized'
  | 'Forbidden'
  | 'Failure';

// core/auth/models/user.model.ts
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  organizationId: string;
  avatarUrl?: string;
}

export type UserRole = 'Admin' | 'Manager' | 'Employee';

// shared/models — доменные модели
export interface DevelopmentPlan {
  id: string;
  title: string;
  description: string;
  status: PlanStatus;
  employeeId: string;
  managerId: string;
  createdAt: string;
  updatedAt: string;
  goals: Goal[];
}

export type PlanStatus = 'Draft' | 'Active' | 'Archived';

export interface Goal {
  id: string;
  title: string;
  description: string;
  planId: string;
  tasks: Task[];
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  dueDate: string;
  completedAt?: string;
  goalId: string;
  commentsCount: number;
}

export type TaskStatus = 'NotStarted' | 'InProgress' | 'Completed' | 'Overdue';

export interface Comment {
  id: string;
  content: string;
  authorId: string;
  authorName: string;
  taskId: string;
  createdAt: string;
}
```

---

## 12. Docker (production)

```dockerfile
# Dockerfile.frontend
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build -- --configuration=production

FROM nginx:alpine
COPY --from=build /app/dist/skill-tracker/browser /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
```

```nginx
# nginx.conf
server {
    listen 80;
    root /usr/share/nginx/html;
    index index.html;

    # SPA fallback
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Proxy API
    location /api/ {
        proxy_pass http://webapi:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    # Proxy Centrifugo
    location /centrifugo/ {
        proxy_pass http://centrifugo:8000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }

    # Кеширование статики
    location ~* \.(js|css|png|jpg|svg|woff2)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

Добавление в `docker-compose.yml`:

```yaml
  frontend:
    build:
      context: ./src/frontend
      dockerfile: Dockerfile
    container_name: frontend
    ports:
      - "4200:80"
    depends_on:
      - webapi
```

---

## 13. Sidebar-навигация по ролям

| Роль | Пункты меню |
|---|---|
| **Admin** | Dashboard · Пользователи · Настройки организации |
| **Manager** | Dashboard · Сотрудники · (employee detail inline) |
| **Employee** | Dashboard · Мои планы · (plan/task detail inline) |

Sidebar рендерится динамически по `currentUser().role` — один компонент `SidebarComponent` с `@switch` по роли.

---

## 14. Принципы и ограничения

| Принцип | Реализация |
|---|---|
| Standalone only | Без `NgModule`, все компоненты standalone |
| Lazy loading | Каждый feature загружается отдельным chunk |
| Signals first | `signal()`, `computed()`, `effect()` вместо BehaviorSubject |
| In-memory tokens | JWT никогда не попадает в localStorage/cookies |
| SCSS variables → CSS props | Все токены через CSS Custom Properties |
| No shadows | Глубина через слои `--bg / --bg2 / --bg3` |
| Minimal motion | Только `pulse` и `fadeIn`, `transition: 0.15s` |
| BEM в SCSS | `.card__header`, `.card__body--active` |
| Self-hosted fonts | DM Sans + Inter из `/assets/fonts/` |
| Smart error handling | Result<T> маппинг из бэкенда, toast-уведомления |