import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ProductosService } from '../../services/productos.service';
import { ClientesService } from '../../services/clientes.service';
import { FacturasService } from '../../services/facturas.service';
import { CarritoItem, Cliente, MetodoPago, Producto } from '../../models';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-facturar',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <h1>Nueva factura</h1>

    <div class="grid grid-2">
      <!-- Catálogo y búsqueda -->
      <div>
        <div class="card">
          <label>Buscar producto (nombre o código)</label>
          <input type="search" [(ngModel)]="busqueda" (input)="buscar()"
                 placeholder="Ej. cerveza, AGU001..." autofocus />
        </div>

        <div class="card" style="padding:0;max-height:60vh;overflow:auto;">
          <table>
            <thead>
              <tr>
                <th>Producto</th>
                <th>Stock</th>
                <th>Precio</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let p of productos">
                <td>
                  <div style="font-weight:600;">{{ p.nombre }}</div>
                  <div style="font-size:12px;color:var(--muted);">
                    {{ p.codigo }} · {{ p.marca }} {{ p.volumen_ml ? '· ' + p.volumen_ml + 'ml' : '' }}
                  </div>
                </td>
                <td>
                  <span class="badge"
                        [class.badge-ok]="p.stock > 0"
                        [class.badge-err]="p.stock === 0">
                    {{ p.stock }}
                  </span>
                </td>
                <td>{{ p.precio_venta | currency:currency:'symbol':'1.0-0' }}</td>
                <td>
                  <button class="btn-accent" (click)="agregar(p)" [disabled]="p.stock === 0">
                    Agregar
                  </button>
                </td>
              </tr>
              <tr *ngIf="!productos.length">
                <td colspan="4" style="text-align:center;color:var(--muted);">Sin resultados</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Carrito + cliente + totales -->
      <div>
        <div class="card">
          <label>Cliente</label>
          <div class="row">
            <select [(ngModel)]="clienteSeleccionadoId" style="flex:1;">
              <option [ngValue]="null">— Consumidor final —</option>
              <option *ngFor="let c of clientes" [ngValue]="c.id">
                {{ c.nombre }} {{ c.documento ? '(' + c.documento + ')' : '' }}
              </option>
            </select>
          </div>

          <label style="margin-top:12px;">Método de pago</label>
          <select [(ngModel)]="metodoPago">
            <option value="efectivo">Efectivo</option>
            <option value="tarjeta">Tarjeta</option>
            <option value="transferencia">Transferencia</option>
            <option value="otro">Otro</option>
          </select>

          <label style="margin-top:12px;">Notas</label>
          <textarea [(ngModel)]="notas" rows="2"></textarea>
        </div>

        <div class="card" style="padding:0;">
          <table>
            <thead>
              <tr>
                <th>Producto</th>
                <th>Cant.</th>
                <th>P. unit</th>
                <th>Subtotal</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let it of carrito; let i = index">
                <td>
                  <div style="font-weight:600;">{{ it.producto.nombre }}</div>
                  <div style="font-size:11px;color:var(--muted);">{{ it.producto.codigo }}</div>
                </td>
                <td style="width:90px;">
                  <input type="number" min="1" [max]="it.producto.stock"
                         [(ngModel)]="it.cantidad" (change)="validarCantidad(it)" />
                </td>
                <td>{{ it.producto.precio_venta | currency:currency:'symbol':'1.0-0' }}</td>
                <td>{{ it.producto.precio_venta * it.cantidad | currency:currency:'symbol':'1.0-0' }}</td>
                <td>
                  <button class="btn-danger" (click)="quitar(i)">×</button>
                </td>
              </tr>
              <tr *ngIf="!carrito.length">
                <td colspan="5" style="text-align:center;color:var(--muted);padding:24px;">
                  Carrito vacío
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="card totales">
          <div class="row total-row">
            <span>Subtotal</span>
            <span class="spacer"></span>
            <span>{{ subtotal | currency:currency:'symbol':'1.0-0' }}</span>
          </div>
          <div class="row total-row">
            <span>Impuesto ({{ taxRate * 100 | number:'1.0-0' }}%)</span>
            <span class="spacer"></span>
            <span>{{ impuesto | currency:currency:'symbol':'1.0-0' }}</span>
          </div>
          <div class="row total-row gran-total">
            <span>TOTAL</span>
            <span class="spacer"></span>
            <span>{{ total | currency:currency:'symbol':'1.0-0' }}</span>
          </div>
          <button class="btn-primary" style="width:100%;margin-top:12px;padding:12px;font-size:16px;"
                  (click)="cobrar()" [disabled]="!carrito.length || cobrando">
            {{ cobrando ? 'Procesando...' : '💵 Cobrar y facturar' }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .totales { background: linear-gradient(135deg, #fff, #faf3e8); }
    .total-row { padding: 6px 0; font-size: 15px; }
    .gran-total {
      border-top: 2px solid var(--accent);
      padding-top: 10px; margin-top: 8px;
      font-size: 22px; font-weight: 700; color: var(--primary-dark);
    }
  `]
})
export class FacturarComponent implements OnInit {
  private productosSrv = inject(ProductosService);
  private clientesSrv = inject(ClientesService);
  private facturasSrv = inject(FacturasService);
  private router = inject(Router);

  productos: Producto[] = [];
  clientes: Cliente[] = [];
  carrito: CarritoItem[] = [];

  busqueda = '';
  clienteSeleccionadoId: string | null = null;
  metodoPago: MetodoPago = 'efectivo';
  notas = '';
  cobrando = false;

  taxRate = environment.taxRate;
  currency = environment.currency;

  async ngOnInit() {
    try {
      [this.productos, this.clientes] = await Promise.all([
        this.productosSrv.listar(),
        this.clientesSrv.listar()
      ]);
    } catch (e: any) {
      console.error(e);
    }
  }

  async buscar() {
    try { this.productos = await this.productosSrv.buscar(this.busqueda); }
    catch (e) { console.error(e); }
  }

  agregar(p: Producto) {
    const existente = this.carrito.find(it => it.producto.id === p.id);
    if (existente) {
      if (existente.cantidad < p.stock) existente.cantidad++;
      else alert('No hay más stock disponible');
    } else {
      this.carrito = [...this.carrito, { producto: p, cantidad: 1 }];
    }
  }

  quitar(i: number) {
    this.carrito = this.carrito.filter((_, idx) => idx !== i);
  }

  validarCantidad(it: CarritoItem) {
    if (it.cantidad < 1) it.cantidad = 1;
    if (it.cantidad > it.producto.stock) {
      alert('Stock insuficiente');
      it.cantidad = it.producto.stock;
    }
  }

  get subtotal(): number {
    return this.carrito.reduce((s, it) => s + it.producto.precio_venta * it.cantidad, 0);
  }

  get impuesto(): number { return this.subtotal * this.taxRate; }
  get total(): number { return this.subtotal + this.impuesto; }

  async cobrar() {
    if (!this.carrito.length) return;
    if (!confirm(`¿Confirmar venta por ${this.total.toFixed(2)}?`)) return;

    this.cobrando = true;
    try {
      const items = this.carrito.map(it => ({
        producto_id: it.producto.id,
        descripcion: `${it.producto.nombre}${it.producto.marca ? ' - ' + it.producto.marca : ''}`,
        cantidad: it.cantidad,
        precio_unitario: it.producto.precio_venta,
        subtotal: it.producto.precio_venta * it.cantidad
      }));

      const factura = await this.facturasSrv.crear({
        cliente_id: this.clienteSeleccionadoId,
        metodo_pago: this.metodoPago,
        notas: this.notas,
        subtotal: this.subtotal,
        impuesto: this.impuesto,
        total: this.total,
        items
      });

      alert(`Factura #${factura.numero} creada con éxito`);
      this.router.navigate(['/facturas']);
    } catch (e: any) {
      alert('Error al facturar: ' + (e.message || e));
    } finally {
      this.cobrando = false;
    }
  }
}
