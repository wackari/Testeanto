import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FacturasService } from '../../services/facturas.service';
import { ProductosService } from '../../services/productos.service';
import { Factura, Producto } from '../../models';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <h1>Dashboard</h1>

    <div class="grid grid-3">
      <div class="card stat">
        <div class="label">Ventas hoy</div>
        <div class="value">{{ ventas.total_ventas | currency:currency:'symbol':'1.0-0' }}</div>
        <div class="hint">{{ ventas.total_facturas }} factura(s)</div>
      </div>
      <div class="card stat">
        <div class="label">Productos activos</div>
        <div class="value">{{ totalProductos }}</div>
        <div class="hint">en catálogo</div>
      </div>
      <div class="card stat warn" *ngIf="bajoStock.length">
        <div class="label">⚠️ Bajo stock</div>
        <div class="value">{{ bajoStock.length }}</div>
        <div class="hint">producto(s) por debajo del mínimo</div>
      </div>
    </div>

    <div class="row" style="margin: 16px 0;">
      <a routerLink="/facturar" class="btn-primary"
         style="display:inline-block;text-decoration:none;padding:10px 18px;border-radius:6px;">
        + Nueva factura
      </a>
    </div>

    <div class="card">
      <h2>Últimas facturas</h2>
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Fecha</th>
            <th>Cliente</th>
            <th>Total</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let f of facturas">
            <td>{{ f.numero }}</td>
            <td>{{ f.fecha | date:'short' }}</td>
            <td>{{ f.cliente?.nombre || 'Consumidor final' }}</td>
            <td>{{ f.total | currency:currency:'symbol':'1.0-0' }}</td>
            <td>
              <span class="badge"
                    [class.badge-ok]="f.estado === 'pagada'"
                    [class.badge-warn]="f.estado === 'pendiente'"
                    [class.badge-err]="f.estado === 'anulada'">
                {{ f.estado }}
              </span>
            </td>
          </tr>
          <tr *ngIf="!facturas.length">
            <td colspan="5" style="text-align:center;color:var(--muted);">No hay facturas aún</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="card" *ngIf="bajoStock.length">
      <h2>Productos con bajo stock</h2>
      <table>
        <thead>
          <tr><th>Código</th><th>Nombre</th><th>Stock</th><th>Mínimo</th></tr>
        </thead>
        <tbody>
          <tr *ngFor="let p of bajoStock">
            <td>{{ p.codigo }}</td>
            <td>{{ p.nombre }}</td>
            <td><span class="badge badge-err">{{ p.stock }}</span></td>
            <td>{{ p.stock_minimo }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  `,
  styles: [`
    .stat .label { color: var(--muted); font-size: 13px; text-transform: uppercase; letter-spacing: .5px; }
    .stat .value { font-size: 32px; font-weight: 700; color: var(--primary-dark); margin: 4px 0; }
    .stat .hint { font-size: 12px; color: var(--muted); }
    .stat.warn { border-left: 4px solid var(--accent); }
  `]
})
export class DashboardComponent implements OnInit {
  private facturasSrv = inject(FacturasService);
  private productosSrv = inject(ProductosService);

  facturas: Factura[] = [];
  bajoStock: Producto[] = [];
  totalProductos = 0;
  ventas = { total_facturas: 0, total_ventas: 0 };
  currency = environment.currency;

  async ngOnInit() {
    try {
      const [facturas, productos, ventas] = await Promise.all([
        this.facturasSrv.listar(10),
        this.productosSrv.listar(),
        this.facturasSrv.ventasHoy()
      ]);
      this.facturas = facturas;
      this.totalProductos = productos.filter(p => p.activo).length;
      this.bajoStock = productos.filter(p => p.stock <= p.stock_minimo);
      this.ventas = ventas;
    } catch (e: any) {
      console.error('Error cargando dashboard', e);
    }
  }
}
