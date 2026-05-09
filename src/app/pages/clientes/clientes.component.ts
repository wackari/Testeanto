import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClientesService } from '../../services/clientes.service';
import { Cliente } from '../../models';

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="row">
      <h1 style="margin:0;">Clientes</h1>
      <div class="spacer"></div>
      <button class="btn-primary" (click)="abrirNuevo()">+ Nuevo cliente</button>
    </div>

    <div class="card" style="margin-top:12px;">
      <input type="search" [(ngModel)]="busqueda" (input)="buscar()"
             placeholder="Buscar por nombre, documento o teléfono..." />
    </div>

    <div class="card" style="padding:0;overflow:auto;">
      <table>
        <thead>
          <tr>
            <th>Documento</th>
            <th>Nombre</th>
            <th>Teléfono</th>
            <th>Email</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let c of clientes">
            <td>{{ c.documento || '—' }}</td>
            <td>{{ c.nombre }}</td>
            <td>{{ c.telefono || '—' }}</td>
            <td>{{ c.email || '—' }}</td>
            <td>
              <button class="btn-ghost" (click)="editar(c)">Editar</button>
              <button class="btn-danger" (click)="eliminar(c)" style="margin-left:6px;">Eliminar</button>
            </td>
          </tr>
          <tr *ngIf="!clientes.length">
            <td colspan="5" style="text-align:center;color:var(--muted);">Sin clientes</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="modal" *ngIf="editando">
      <div class="modal-card card">
        <h2>{{ editando.id ? 'Editar' : 'Nuevo' }} cliente</h2>
        <div class="grid grid-2">
          <div>
            <label>Documento</label>
            <input [(ngModel)]="editando.documento" />
          </div>
          <div>
            <label>Nombre *</label>
            <input [(ngModel)]="editando.nombre" required />
          </div>
          <div>
            <label>Teléfono</label>
            <input [(ngModel)]="editando.telefono" />
          </div>
          <div>
            <label>Email</label>
            <input type="email" [(ngModel)]="editando.email" />
          </div>
          <div style="grid-column: 1 / -1;">
            <label>Dirección</label>
            <input [(ngModel)]="editando.direccion" />
          </div>
        </div>
        <div class="row" style="margin-top:16px;">
          <div class="spacer"></div>
          <button class="btn-ghost" (click)="editando = null">Cancelar</button>
          <button class="btn-primary" (click)="guardar()" [disabled]="guardando">
            {{ guardando ? 'Guardando...' : 'Guardar' }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .modal { position: fixed; inset: 0; background: rgba(0,0,0,.5);
             display:flex; align-items:center; justify-content:center; z-index:100; }
    .modal-card { width: 100%; max-width: 600px; }
  `]
})
export class ClientesComponent implements OnInit {
  private srv = inject(ClientesService);

  clientes: Cliente[] = [];
  busqueda = '';
  editando: Partial<Cliente> | null = null;
  guardando = false;

  async ngOnInit() { await this.cargar(); }

  async cargar() {
    try { this.clientes = await this.srv.listar(); }
    catch (e: any) { alert('Error: ' + (e.message || e)); }
  }

  async buscar() {
    try { this.clientes = await this.srv.buscar(this.busqueda); }
    catch (e: any) { console.error(e); }
  }

  abrirNuevo() { this.editando = { nombre: '' }; }
  editar(c: Cliente) { this.editando = { ...c }; }

  async guardar() {
    if (!this.editando?.nombre) {
      alert('El nombre es obligatorio');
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

  async eliminar(c: Cliente) {
    if (!confirm(`¿Eliminar a "${c.nombre}"?`)) return;
    try {
      await this.srv.eliminar(c.id);
      await this.cargar();
    } catch (e: any) { alert('Error: ' + (e.message || e)); }
  }
}
