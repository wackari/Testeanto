import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="layout">
      <aside class="sidebar">
        <div class="brand">
          <span class="logo">🍷</span>
          <div>
            <div class="brand-title">Licorería</div>
            <div class="brand-sub">Sistema de Facturación</div>
          </div>
        </div>
        <nav>
          <a routerLink="/dashboard" routerLinkActive="active">📊 Dashboard</a>
          <a routerLink="/facturar" routerLinkActive="active">🧾 Facturar</a>
          <a routerLink="/facturas" routerLinkActive="active">📋 Facturas</a>
          <a routerLink="/productos" routerLinkActive="active">🍾 Productos</a>
          <a routerLink="/clientes" routerLinkActive="active">👤 Clientes</a>
        </nav>
        <div class="footer">v1.0 · Supabase + Angular</div>
      </aside>
      <main class="main">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [`
    .layout { display: flex; min-height: 100vh; }
    .sidebar {
      width: 240px;
      background: linear-gradient(180deg, var(--primary-dark), var(--primary));
      color: white;
      display: flex;
      flex-direction: column;
      padding: 20px 0;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 0 20px 20px 20px;
      border-bottom: 1px solid rgba(255,255,255,.15);
    }
    .logo { font-size: 32px; }
    .brand-title { font-size: 18px; font-weight: 700; }
    .brand-sub { font-size: 11px; opacity: .8; }
    nav { display: flex; flex-direction: column; padding: 12px 0; flex: 1; }
    nav a {
      color: white;
      padding: 10px 20px;
      text-decoration: none;
      font-size: 14px;
      font-weight: 500;
      transition: background .15s;
      border-left: 3px solid transparent;
    }
    nav a:hover { background: rgba(255,255,255,.1); }
    nav a.active {
      background: rgba(255,255,255,.15);
      border-left-color: var(--accent);
    }
    .footer { padding: 12px 20px; font-size: 11px; opacity: .6; }
    .main { flex: 1; padding: 24px; overflow-y: auto; }
    @media (max-width: 700px) {
      .layout { flex-direction: column; }
      .sidebar { width: 100%; }
      nav { flex-direction: row; overflow-x: auto; }
      nav a { white-space: nowrap; border-left: none; border-bottom: 3px solid transparent; }
      nav a.active { border-left: none; border-bottom-color: var(--accent); }
    }
  `]
})
export class AppComponent {}
