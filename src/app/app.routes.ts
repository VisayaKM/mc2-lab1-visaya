import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'home',
    loadComponent: () =>
      import('./home/home.page').then((m) => m.HomePage),
  },
  {
    path: 'products',
    loadComponent: () =>
      import('./products/products.page').then((m) => m.ProductsPage),
  },
  {
    path: 'sales',
    loadComponent: () =>
      import('./sales/sales.page').then((m) => m.SalesPage),
  },
  {
    path: 'sales/:id',
    loadComponent: () =>
      import('./sale-detail/sale-detail.page').then((m) => m.SaleDetailPage),
  },
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
];