import { Injectable, inject } from '@angular/core';
import { SupabaseService } from './supabase.service';
import { Categoria, Producto } from '../models';

@Injectable({ providedIn: 'root' })
export class ProductosService {
  private sb = inject(SupabaseService);

  async listar(): Promise<Producto[]> {
    const { data, error } = await this.sb.client
      .from('productos')
      .select('*')
      .order('nombre');
    if (error) throw error;
    return data ?? [];
  }

  async buscar(query: string): Promise<Producto[]> {
    const q = query.trim();
    if (!q) return this.listar();
    const { data, error } = await this.sb.client
      .from('productos')
      .select('*')
      .or(`nombre.ilike.%${q}%,codigo.ilike.%${q}%,marca.ilike.%${q}%`)
      .eq('activo', true)
      .limit(50);
    if (error) throw error;
    return data ?? [];
  }

  async obtener(id: string): Promise<Producto | null> {
    const { data, error } = await this.sb.client
      .from('productos')
      .select('*')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  }

  async crear(p: Partial<Producto>): Promise<Producto> {
    const { data, error } = await this.sb.client
      .from('productos')
      .insert(p)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async actualizar(id: string, p: Partial<Producto>): Promise<Producto> {
    const { data, error } = await this.sb.client
      .from('productos')
      .update(p)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async eliminar(id: string): Promise<void> {
    const { error } = await this.sb.client.from('productos').delete().eq('id', id);
    if (error) throw error;
  }

  async categorias(): Promise<Categoria[]> {
    const { data, error } = await this.sb.client
      .from('categorias')
      .select('*')
      .order('nombre');
    if (error) throw error;
    return data ?? [];
  }
}
