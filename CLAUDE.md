# CLAUDE.md

> Контекстный файл для Claude Code. Читай перед каждой задачей.

## Проект

**SkillTracker** — веб-приложение для автоматизации профессионального развития сотрудников. Менеджеры ставят цели и отслеживают прогресс, сотрудники видят задачи и отмечают выполнение.

Дедлайн: **11 апреля 2026**.

---

## Архитектура бэкенда (готов)

**Стек:** C# / ASP.NET Core 8, EF Core (PostgreSQL, snake_case), Redis, MinIO, FluentEmail/Mailpit, Serilog/Seq, Centrifugo, Docker Compose.

**Слои (Clean Architecture):**
- **Domain** — анемичные сущности (чистые data models, без бизнес-методов). Бизнес-логика живёт в Application.
- **Application** — CQRS-хендлеры (без MediatR), FluentValidation, Result pattern из SharedKernel, `ICacheableQuery`, Domain Events поднимаются из хендлеров.
- **Infrastructure** — EF Core конфигурации, `MinioFileStorage` (через named HttpClient, без SDK), `OverdueTasksBackgroundService`, репозитории.
- **Presentation (WebApi)** — контроллеры, JWT auth, RBAC.
- **SharedKernel** — `Entity`, `Error`, `ErrorType`, `Result`, `Result<T>`, `ValidationError`, `IDomainEvent`, `IDomainEventHandler`, `IDateTimeProvider`.

**Домен:**
```
Organization → Users (Admin | Manager | Employee, через InviteToken)
  → DevelopmentPlans (Draft | Active | Archived)
    → Goals
      → Tasks (NotStarted | InProgress | Completed | Overdue)
        → Comments
```

**API контроллеры:** Auth, Organizations, InviteTokens, DevelopmentPlans, Goals, Tasks, Comments, Files.

**Docker-сервисы:** PostgreSQL(:5432), Redis(:6379), MinIO(:9000/:9001), Mailpit(:1025/:8025), Seq(:8081), Centrifugo(:8000).

---

## Архитектура фронтенда (в разработке)

**Стек:** Angular 17+ (standalone components), SCSS, NgRx SignalStore, centrifuge-ts.

**Полная архитектура:** см. `docs/architecture/frontend-architecture.md`

### Структура проекта

```
src/app/
├── core/                    # Singleton-сервисы
│   ├── auth/                # AuthService, TokenStorageService, interceptors, guards
│   ├── api/                 # API-сервисы (1:1 с контроллерами бэка)
│   ├── notifications/       # CentrifugoService, NotificationStore
│   └── services/            # ThemeService, BreakpointService
├── shared/                  # Переиспользуемые компоненты
│   ├── components/          # button, badge, card, sidebar, topbar, modal, toast, ...
│   ├── directives/
│   ├── pipes/
│   └── models/              # ApiResult<T>, ApiError, pagination
├── features/                # Lazy-loaded по ролям
│   ├── auth/                # login, register, accept-invite
│   ├── admin/               # dashboard, users-management, org-settings
│   ├── manager/             # dashboard, employees-list, employee-detail
│   └── employee/            # dashboard, plan-detail, task-detail
└── layouts/
    ├── auth-layout/         # Центрированная форма
    └── dashboard-layout/    # Sidebar (240px) + content
```

### Ключевые решения

- **Standalone only** — без NgModule.
- **Signals first** — `signal()`, `computed()`, `effect()` вместо BehaviorSubject.
- **JWT in-memory** — токены хранятся в signal, НЕ в localStorage/cookies.
- **Функциональные guards** — `authGuard`, `roleGuard` (Angular 17 стиль).
- **Функциональные interceptors** — `authInterceptor` (Authorization header), `errorInterceptor` (401→refresh, 403→redirect).
- **API-сервисы** — тонкие обёртки над `ApiClientService`, один к одному с контроллерами.
- **NgRx SignalStore** — один store на feature-домен, `withState`/`withComputed`/`withMethods`.
- **BEM в SCSS** — `.card__header`, `.btn--primary`.

### SCSS Design Tokens

```scss
// Backgrounds
--bg: #0d1117;  --bg2: #161b22;  --bg3: #21262d;
// Border
--border: #30363d;
// Text
--text: #e6edf3;  --text-muted: #7d8590;  --text-dim: #484f58;
// Accent
--accent: #2f81f7;  --accent-glow: rgba(47, 129, 247, 0.15);
// Semantic
--success: #3fb950;  --warning: #d29922;  --danger: #f85149;  --purple: #bc8cff;
// Layout
--sidebar-width: 240px;  --topbar-height: 56px;  --page-gutter: 24px;
// Radius
--radius: 6px;
// Fonts
--font-body: 'DM Sans', sans-serif;  --font-data: 'Inter', sans-serif;
// Base: 14px / 1.5
```

### Компоненты UI

- **Навигация:** sticky topbar (56px), `backdrop-filter: blur(12px)`, 85% opacity.
- **Кнопки:** `btn-primary` (solid blue) и `btn-ghost` (transparent → bg3 on hover), 6px radius, 1px border.
- **Бейджи:** `background` 10-15% opacity цвета, `border` 25-30% opacity, полный цвет для текста.
- **Карточки:** `--bg2` фон, `1px solid var(--border)`, без box-shadow. Глубина через слои фонов.
- **Статус-индикаторы:** filled green (done), pulsing blue (in progress), hollow gray (planned), red (overdue).
- **Анимации:** только `pulse` (2s opacity loop) и `fadeIn` (4px translateY + opacity). `transition: all 0.15s ease`.

### Layout

```
Dashboard: grid 240px / 1fr
Auth:      центрированная форма, single-column
Spacing:   4, 8, 10, 12, 14, 16, 20, 24, 32, 48px
```

---

## Figma

UI Kit и все экраны спроектированы в Figma. Подключена через MCP.

**Что есть в Figma:**
- Полный UI Kit (цвета, типографика, компоненты)
- Auth экраны (login, register, accept-invite)
- Employee экраны ×3 (dashboard, plan-detail, task-detail)
- Manager экраны ×3 (dashboard, employees-list, employee-detail)
- Admin экраны ×3 (dashboard, users-management, org-settings)

**Как использовать:** при реализации экрана вызывай `get_design_context` или `get_screenshot` для конкретного Figma node, чтобы получить точные размеры, отступы и стили.

**Шрифты:** DM Sans (body, buttons, UI copy, weights 400-600) + Inter (data-adjacent: timestamps, metrics, metadata).

**Quirks Figma MCP:**
- `ALL_FILLS` нельзя миксовать с `FRAME_FILL` — используй отдельно или с `STROKE_COLOR`.
- DM Sans: стиль `"SemiBold"` (без пробела). Inter: стиль `"Semi Bold"` (с пробелом).
- Node-specific screenshots вместо page-level (иначе timeout).
- Cross-page node lookup: сначала `figma.setCurrentPageAsync(page)`, потом `findOne`.

---

## Принципы разработки

1. **Анемичные сущности** — доменные модели без бизнес-методов. Вся логика в Application-хендлерах. Не генерируй rich domain models.
2. **Инкрементальная реализация** — один feature за раз: сначала полностью, потом следующий.
3. **Self-hosted шрифты** — DM Sans + Inter из `/assets/fonts/`, не Google Fonts CDN.
4. **No shadows** — глубина только через слои `--bg / --bg2 / --bg3`.
5. **Minimal motion** — никаких scroll-анимаций, parallax, entrance-анимаций на компонентах.
6. **Docker:** multi-stage build для фронтенда (node:20 → nginx:alpine), reverse proxy к API через nginx.
7. **Env vars:** `__` (двойной underscore) как разделитель иерархии для ASP.NET Core `IConfiguration`.


---

## Структура репозитория

```
SkillTracker/
├── src/
│   ├── backend/              # ASP.NET Core solution
│   │   ├── Domain/
│   │   ├── Application/
│   │   ├── Infrastructure/
│   │   ├── WebApi/
│   │   └── SharedKernel/
│   └── frontend/             # Angular app
│       └── src/
├── docs/
│   └── architecture/
│       └── frontend-architecture.md
├── docker-compose.yml
├── .env.example
├── Makefile
└── CLAUDE.md                 # ← этот файл
```