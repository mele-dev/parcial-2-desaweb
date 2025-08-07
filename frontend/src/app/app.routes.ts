import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { noAuthGuard } from './guards/no-auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
  {
    path: 'home',
    loadComponent: () =>
      import('./pages/home/home.page').then((m) => m.HomePage),
  },
  {
    path: 'cart',
    loadComponent: () =>
      import('./pages/cart/cart.component').then((m) => m.CartComponent),
  },
  {
    path: 'novedades',
    loadComponent: () =>
      import('./pages/novedades/novedades.component').then((m) => m.NovedadesComponent),
  },
  {
    path: 'user-profile',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./components/register/register.component').then(
        (m) => m.RegisterComponent
      ),
  },
  {
    path: 'users-purchases',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/sales/sales.page').then((m) => m.SalesPage),
  },
  {
    path: 'login',
    canActivate: [noAuthGuard],
    loadComponent: () =>
      import('./components/login/login.component').then(
        (m) => m.LoginComponent
      ),
  },
  {
    path: 'auth-google',
    canActivate: [noAuthGuard],
    loadComponent: () =>
      import('./components/login/login.component').then(
        (m) => m.LoginComponent
      ),
  },
  {
    path: 'password',
    canActivate: [noAuthGuard],
    loadComponent: () =>
      import('./components/email-request/email-request.component').then(
        (m) => m.EmailRequestComponent
      ),
  },
  {
    path: 'password-reset',
    canActivate: [noAuthGuard],
    loadComponent: () =>
      import('./components/modal-for-token/modal-for-token.component').then(
        (m) => m.ModalForTokenComponent
      ),
  },
  {
    path: 'product-card',
    loadComponent: () =>
      import('./components/product-card/product-card.component').then(
        (m) => m.ProductCardComponent
      ),
  },
  {
    path: 'register',
    canActivate: [noAuthGuard],
    loadComponent: () =>
      import('./components/register/register.component').then(
        (m) => m.RegisterComponent
      ),
  },
  {
    path: 'product-form',
    loadComponent: () =>
      import('./components/product-form/product-form.component').then(
        (m) => m.ProductFormComponent
      ),
  },
  {
    path: 'suplantate-user',
    loadComponent: () =>
      import('./pages/suplantate-user/suplantate-user.component').then(
        (m) => m.SuplantateUserComponent
      ),
  },
  {
    path: 'product-form/:id',
    loadComponent: () =>
      import('./components/product-form/product-form.component').then(
        (m) => m.ProductFormComponent
      ),
  },
];
