import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductosService } from '../../services/productos.service';
import { Categoria, Producto } from '../../models';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="row">
      <h1 style="margin:0;">Productos</h1>
      <div class="spacer"></div>
      <button class="btn-primary" (click)="abrirNuevo()">+ Nuevo producto</button>
    </div>

    <div class="card" style="margin-top:12px;">
      <input type="search" [(ngModel)]="busqueda" (input)="buscar()"
             placeholder="Buscar por nombre, código o marca..." />
    </div>

    <div class="card" style="padding:0;overflow:auto;">
      <table>
        <thead>
          <tr>
            <th>Código</th>
            <th>Nombre</th>
            <th>Marca</th>
            <th>Vol. (ml)</th>
            <th>Precio</th>
            <th>Stock</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let p of productos">
            <td>{{ p.codigo }}</td>
            <td>{{ p.nombre }}</td>
            <td>{{ p.marca || '—' }}</td>
            <td>{{ p.volumen_ml || '—' }}</td>
            <td>{{ p.precio_venta | currency:currency:'symbol':'1.0-0' }}</td>
            <td>
              <span class="badge"
                    [class.badge-ok]="p.stock > p.stock_minimo"
                    [class.badge-warn]="p.stock <= p.stock_minimo && p.stock > 0"
                    [class.badge-err]="p.stock === 0">
                {{ p.stock }}
              </span>
            </td>
            <td>
              <button class="btn-ghost" (click)="editar(p)">Editar</button>
              <button class="btn-danger" (click)="eliminar(p)" style="margin-left:6px;">Eliminar</button>
            </td>
          </tr>
          <tr *ngIf="!productos.length">
            <td colspan="7" style="text-align:center;color:var(--muted);">Sin productos</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Modal -->
    <div class="modal" *ngIf="editando">
      <div class="modal-card card">
        <h2>{{ editando.id ? 'Editar' : 'Nuevo' }} producto</h2>
        <div class="grid grid-2">
          <div>
            <label>Código *</label>
            <input [(ngModel)]="editando.codigo" required />
          </div>
          <div>
            <label>Nombre *</label>
            <input [(ngModel)]="editando.nombre" required />
          </div>
          <div>
            <label>Marca</label>
            <input [(ngModel)]="editando.marca" />
          </div>
          <div>
            <label>Categoría</label>
            <select [(ngModel)]="editando.categoria_id">
              <option [ngValue]="null">— Sin categoría —</option>
              <option *ngFor="let c of categorias" [ngValue]="c.id">{{ c.nombre }}</option>
            </select>
          </div>
          <div>
            <label>Volumen (ml)</label>
            <input type="number" [(ngModel)]="editando.volumen_ml" />
          </div>
          <div>
            <label>Grado alcohol (%)</label>
            <input type="number" step="0.1" [(ngModel)]="editando.grado_alcohol" />
          </div>
          <div>
            <label>Precio compra</label>
            <input type="number" step="0.01" [(ngModel)]="editando.precio_compra" />
          </div>
          <div>
            <label>Precio venta *</label>
            <input type="number" step="0.01" [(ngModel)]="editando.precio_venta" required />
          </div>
          <div>
            <label>Stock</label>
            <input type="number" [(ngModel)]="editando.stock" />
          </div>
          <div>
            <label>Stock mínimo</label>
            <input type="number" [(ngModel)]="editando.stock_minimo" />
          </div>
        </div>
        <div class="row" style="margin-top:16px;">
          <div class="spacer"></div>
          <button class="btn-ghost" (click)="cancelar()">Cancelar</button>
          <button class="btn-primary" (click)="guardar()" [disabled]="guardando">
            {{ guardando ? 'Guardando...' : 'Guardar' }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .modal {
      position: fixed; inset: 0;
      background: rgba(0,0,0,.5);
      display: flex; align-items: center; justify-content: center;
      z-index: 100;
    }
    .modal-card { width: 100%; max-width: 720px; max-height: 90vh; overflow:auto; }
  `]
})
export class ProductosComponent implements OnInit {
  private srv = inject(ProductosService);

  productos: Producto[] = [];
  categorias: Categoria[] = [];
  busqueda = '';
  editando: Partial<Producto> | null = null;
  guardando = false;
  currency = environment.currency;

  async ngOnInit() {
    await this.cargar();
    try { this.categorias = await this.srv.categorias(); } catch {}
  }

  async cargar() {
    try { this.productos = await this.srv.listar(); }
    catch (e: any) { alert('Error: ' + (e.message || e)); }
  }

  async buscar() {
    try { this.productos = await this.srv.buscar(this.busqueda); }
    catch (e: any) { console.error(e); }
  }

  abrirNuevo() {
    this.editando = {
      codigo: '', nombre: '', marca: '', categoria_id: null,
      volumen_ml: 750, grado_alcohol: 0,
      precio_compra: 0, precio_venta: 0,
      stock: 0, stock_minimo: 5, activo: true
    };
  }

  editar(p: Producto) { this.editando = { ...p }; }
  cancelar() { this.editando = null; }

  async guardar() {
    if (!this.editando) return;
    if (!this.editando.codigo || !this.editando.nombre || !this.editando.precio_venta) {
      alert('Código, nombre y precio de venta son obligatorios');
      return;
    }
    this.guardando = true;
    try {
      if (this.editando.id) {
        await this.srv.actualizar(this.editando.id, this.editando);
      } else {
        await this.srv.crear(this.editando);
      }
      this.editando = null;
      await this.cargar();
    } catch (e: any) {
      alert('Error: ' + (e.message || e));
    } finally {
      this.guardando = false;
    }
  }

  async eliminar(p: Producto) {
    if (!confirm(`¿Eliminar "${p.nombre}"?`)) return;
    try {
      await this.srv.eliminar(p.id);
      await this.cargar();
    } catch (e: any) { alert('Error: ' + (e.message || e)); }
  }
}
