import { Injectable, inject } from '@angular/core';
import { SupabaseService } from './supabase.service';
import { Cliente } from '../models';

@Injectable({ providedIn: 'root' })
export class ClientesService {
  private sb = inject(SupabaseService);

  async listar(): Promise<Cliente[]> {
    const { data, error } = await this.sb.client
      .from('clientes')
      .select('*')
      .order('nombre');
    if (error) throw error;
    return data ?? [];
  }

  async buscar(query: string): Promise<Cliente[]> {
    const q = query.trim();
    if (!q) return this.listar();
    const { data, error } = await this.sb.client
      .from('clientes')
      .select('*')
      .or(`nombre.ilike.%${q}%,documento.ilike.%${q}%,telefono.ilike.%${q}%`)
      .limit(20);
    if (error) throw error;
    return data ?? [];
  }

  async crear(c: Partial<Cliente>): Promise<Cliente> {
    const { data, error } = await this.sb.client
      .from('clientes')
      .insert(c)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async actualizar(id: string, c: Partial<Cliente>): Promise<Cliente> {
    const { data, error } = await this.sb.client
      .from('clientes')
      .update(c)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async eliminar(id: string): Promise<void> {
    const { error } = await this.sb.client.from('clientes').delete().eq('id', id);
    if (error) throw error;
  }
}
