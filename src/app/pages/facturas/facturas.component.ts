import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FacturasService } from '../../services/facturas.service';
import { Factura } from '../../models';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-facturas',
  standalone: true,
  imports: [CommonModule],
  template: `
    <h1>Facturas</h1>

    <div class="card" style="padding:0;overflow:auto;">
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Fecha</th>
            <th>Cliente</th>
            <th>Método pago</th>
            <th>Total</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let f of facturas">
            <td><strong>{{ f.numero }}</strong></td>
            <td>{{ f.fecha | date:'short' }}</td>
            <td>{{ f.cliente?.nombre || 'Consumidor final' }}</td>
            <td style="text-transform:capitalize;">{{ f.metodo_pago }}</td>
            <td>{{ f.total | currency:currency:'symbol':'1.0-0' }}</td>
            <td>
              <span class="badge"
                    [class.badge-ok]="f.estado === 'pagada'"
                    [class.badge-warn]="f.estado === 'pendiente'"
                    [class.badge-err]="f.estado === 'anulada'">
                {{ f.estado }}
              </span>
            </td>
            <td>
              <button class="btn-ghost" (click)="ver(f)">Ver</button>
              <button class="btn-danger" (click)="anular(f)"
                      *ngIf="f.estado !== 'anulada'" style="margin-left:6px;">Anular</button>
            </td>
          </tr>
          <tr *ngIf="!facturas.length">
            <td colspan="7" style="text-align:center;color:var(--muted);">No hay facturas</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Detalle -->
    <div class="modal" *ngIf="seleccionada">
      <div class="modal-card card">
        <div class="row">
          <h2 style="margin:0;">Factura #{{ seleccionada.numero }}</h2>
          <div class="spacer"></div>
          <button class="btn-ghost" (click)="imprimir()">🖨️ Imprimir</button>
          <button class="btn-ghost" (click)="seleccionada = null">Cerrar</button>
        </div>
        <div id="ticket" style="margin-top:12px;">
          <div class="ticket-header">
            <h3>🍷 Licorería</h3>
            <div>Factura N° {{ seleccionada.numero }}</div>
            <div>{{ seleccionada.fecha | date:'medium' }}</div>
          </div>
          <hr>
          <div><strong>Cliente:</strong> {{ seleccionada.cliente?.nombre || 'Consumidor final' }}</div>
          <div *ngIf="seleccionada.cliente?.documento"><strong>Doc:</strong> {{ seleccionada.cliente?.documento }}</div>
          <hr>
          <table style="width:100%;border:none;box-shadow:none;">
            <thead>
              <tr><th>Desc.</th><th>Cant.</th><th>P.U.</th><th>Subt.</th></tr>
            </thead>
            <tbody>
              <tr *ngFor="let it of seleccionada.items">
                <td>{{ it.descripcion }}</td>
                <td>{{ it.cantidad }}</td>
                <td>{{ it.precio_unitario | currency:currency:'symbol':'1.0-0' }}</td>
                <td>{{ it.subtotal | currency:currency:'symbol':'1.0-0' }}</td>
              </tr>
            </tbody>
          </table>
          <hr>
          <div class="row"><span>Subtotal</span><div class="spacer"></div><span>{{ seleccionada.subtotal | currency:currency:'symbol':'1.0-0' }}</span></div>
          <div class="row"><span>Impuesto</span><div class="spacer"></div><span>{{ seleccionada.impuesto | currency:currency:'symbol':'1.0-0' }}</span></div>
          <div class="row" style="font-size:18px;font-weight:700;">
            <span>TOTAL</span><div class="spacer"></div>
            <span>{{ seleccionada.total | currency:currency:'symbol':'1.0-0' }}</span>
          </div>
          <hr>
          <div>Pago: <strong style="text-transform:capitalize;">{{ seleccionada.metodo_pago }}</strong></div>
          <div *ngIf="seleccionada.notas">Notas: {{ seleccionada.notas }}</div>
          <div style="text-align:center;margin-top:14px;font-size:12px;color:var(--muted);">
            ¡Gracias por su compra!
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .modal { position: fixed; inset: 0; background: rgba(0,0,0,.5);
             display:flex; align-items:center; justify-content:center; z-index:100; }
    .modal-card { width: 100%; max-width: 600px; max-height: 90vh; overflow:auto; }
    .ticket-header { text-align: center; }
    .ticket-header h3 { margin: 0 0 4px 0; }
    @media print {
      body * { visibility: hidden; }
      #ticket, #ticket * { visibility: visible; }
      #ticket { position: absolute; left: 0; top: 0; width: 100%; }
    }
  `]
})
export class FacturasComponent implements OnInit {
  private srv = inject(FacturasService);

  facturas: Factura[] = [];
  seleccionada: Factura | null = null;
  currency = environment.currency;

  async ngOnInit() { await this.cargar(); }

  async cargar() {
    try { this.facturas = await this.srv.listar(100); }
    catch (e: any) { alert('Error: ' + (e.message || e)); }
  }

  async ver(f: Factura) {
    try { this.seleccionada = await this.srv.obtener(f.id); }
    catch (e: any) { alert('Error: ' + (e.message || e)); }
  }

  async anular(f: Factura) {
    if (!confirm(`¿Anular factura #${f.numero}?`)) return;
    try {
      await this.srv.anular(f.id);
      await this.cargar();
    } catch (e: any) { alert('Error: ' + (e.message || e)); }
  }

  imprimir() { window.print(); }
}
