import { Routes } from '@angular/router';

import { authGuard } from './core/auth/guards/auth.guard';
import { roleGuard } from './core/auth/guards/role.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'auth/login',
    pathMatch: 'full',
  },
  {
    path: 'auth',
    loadComponent: () =>
      import('./layouts/auth-layout/auth-layout').then(m => m.AuthLayout),
    children: [
      { path: '', redirectTo: 'login', pathMatch: 'full' },
      {
        path: 'login',
        loadComponent: () =>
          import('./features/auth/pages/login/login').then(m => m.Login),
      },
      {
        path: 'register',
        loadComponent: () =>
          import('./features/auth/pages/register/register').then(m => m.Register),
      },
      {
        path: 'accept-invite',
        loadComponent: () =>
          import('./features/auth/pages/accept-invite/accept-invite').then(m => m.AcceptInvite),
      },
      { path: '**', redirectTo: 'login' },
    ],
  },
  {
    path: 'onboarding',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/onboarding/onboarding').then(m => m.Onboarding),
  },
  {
    path: 'employee',
    loadComponent: () =>
      import('./layouts/dashboard-layout/dashboard-layout').then(m => m.DashboardLayout),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Employee'] },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/employee/pages/dashboard/dashboard').then(m => m.EmployeeDashboard),
      },
      {
        path: 'plans/:id',
        loadComponent: () =>
          import('./features/employee/pages/plan-detail/plan-detail').then(m => m.PlanDetail),
      },
      {
        path: 'tasks/:id',
        loadComponent: () =>
          import('./features/employee/pages/task-detail/task-detail').then(m => m.TaskDetail),
      },
    ],
  },
  {
    path: 'manager',
    loadComponent: () =>
      import('./layouts/dashboard-layout/dashboard-layout').then(m => m.DashboardLayout),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Manager'] },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/manager/pages/dashboard/manager-dashboard').then(m => m.ManagerDashboard),
      },
      {
        path: 'employees',
        loadComponent: () =>
          import('./features/manager/pages/employees-list/employees-list').then(m => m.EmployeesList),
      },
      {
        path: 'employees/:id',
        loadComponent: () =>
          import('./features/manager/pages/employee-detail/employee-detail').then(m => m.EmployeeDetail),
      },
    ],
  },
  {
    path: '**',
    redirectTo: 'auth/login',
  },
];
