export interface Categoria {
  id: string;
  nombre: string;
  descripcion?: string | null;
}

export interface Producto {
  id: string;
  codigo: string;
  nombre: string;
  marca?: string | null;
  categoria_id?: string | null;
  volumen_ml?: number | null;
  grado_alcohol?: number | null;
  precio_compra: number;
  precio_venta: number;
  stock: number;
  stock_minimo: number;
  activo: boolean;
}

export interface Cliente {
  id: string;
  documento?: string | null;
  nombre: string;
  telefono?: string | null;
  email?: string | null;
  direccion?: string | null;
}

export type MetodoPago = 'efectivo' | 'tarjeta' | 'transferencia' | 'otro';
export type EstadoFactura = 'pagada' | 'pendiente' | 'anulada';

export interface Factura {
  id: string;
  numero: number;
  cliente_id?: string | null;
  fecha: string;
  subtotal: number;
  impuesto: number;
  total: number;
  metodo_pago: MetodoPago;
  estado: EstadoFactura;
  notas?: string | null;
  cliente?: Cliente | null;
  items?: FacturaItem[];
}

export interface FacturaItem {
  id?: string;
  factura_id?: string;
  producto_id?: string | null;
  descripcion: string;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
}

export interface CarritoItem {
  producto: Producto;
  cantidad: number;
}
