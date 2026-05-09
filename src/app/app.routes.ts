import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  {
    path: 'dashboard',
    loadComponent: () => import('./pages/dashboard/dashboard.component').then(m => m.DashboardComponent)
  },
  {
    path: 'productos',
    loadComponent: () => import('./pages/productos/productos.component').then(m => m.ProductosComponent)
  },
  {
    path: 'clientes',
    loadComponent: () => import('./pages/clientes/clientes.component').then(m => m.ClientesComponent)
  },
  {
    path: 'facturar',
    loadComponent: () => import('./pages/facturar/facturar.component').then(m => m.FacturarComponent)
  },
  {
    path: 'facturas',
    loadComponent: () => import('./pages/facturas/facturas.component').then(m => m.FacturasComponent)
  },
  { path: '**', redirectTo: 'dashboard' }
];
