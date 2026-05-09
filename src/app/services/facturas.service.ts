import { Injectable, inject } from '@angular/core';
import { SupabaseService } from './supabase.service';
import { Factura, FacturaItem, MetodoPago } from '../models';

export interface CrearFacturaPayload {
  cliente_id?: string | null;
  metodo_pago: MetodoPago;
  notas?: string;
  items: FacturaItem[];
  subtotal: number;
  impuesto: number;
  total: number;
}

@Injectable({ providedIn: 'root' })
export class FacturasService {
  private sb = inject(SupabaseService);

  async listar(limit = 50): Promise<Factura[]> {
    const { data, error } = await this.sb.client
      .from('facturas')
      .select('*, cliente:clientes(*)')
      .order('fecha', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return (data ?? []) as Factura[];
  }

  async obtener(id: string): Promise<Factura | null> {
    const { data, error } = await this.sb.client
      .from('facturas')
      .select('*, cliente:clientes(*), items:factura_items(*)')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data as Factura;
  }

  async crear(payload: CrearFacturaPayload): Promise<Factura> {
    const { items, ...cabecera } = payload;

    const { data: factura, error: errFac } = await this.sb.client
      .from('facturas')
      .insert(cabecera)
      .select()
      .single();
    if (errFac) throw errFac;

    const itemsConId = items.map(it => ({
      factura_id: factura.id,
      producto_id: it.producto_id ?? null,
      descripcion: it.descripcion,
      cantidad: it.cantidad,
      precio_unitario: it.precio_unitario,
      subtotal: it.subtotal
    }));

    const { error: errItems } = await this.sb.client
      .from('factura_items')
      .insert(itemsConId);
    if (errItems) {
      // rollback manual
      await this.sb.client.from('facturas').delete().eq('id', factura.id);
      throw errItems;
    }

    return factura as Factura;
  }

  async anular(id: string): Promise<void> {
    const { error } = await this.sb.client
      .from('facturas')
      .update({ estado: 'anulada' })
      .eq('id', id);
    if (error) throw error;
  }

  async ventasHoy(): Promise<{ total_facturas: number; total_ventas: number }> {
    const inicio = new Date();
    inicio.setHours(0, 0, 0, 0);
    const { data, error } = await this.sb.client
      .from('facturas')
      .select('total, estado')
      .gte('fecha', inicio.toISOString())
      .eq('estado', 'pagada');
    if (error) throw error;
    const rows = data ?? [];
    return {
      total_facturas: rows.length,
      total_ventas: rows.reduce((s, r: any) => s + Number(r.total), 0)
    };
  }
}
