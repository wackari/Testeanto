-- Esquema de base de datos para sistema de facturación de licorería
-- Ejecutar este script en el SQL Editor de Supabase

-- Extensiones
create extension if not exists "uuid-ossp";

-- =====================================================
-- Tabla de categorías (cerveza, vino, ron, whisky, etc.)
-- =====================================================
create table if not exists categorias (
  id uuid primary key default uuid_generate_v4(),
  nombre text not null unique,
  descripcion text,
  created_at timestamptz default now()
);

-- =====================================================
-- Tabla de productos
-- =====================================================
create table if not exists productos (
  id uuid primary key default uuid_generate_v4(),
  codigo text unique not null,
  nombre text not null,
  marca text,
  categoria_id uuid references categorias(id) on delete set null,
  volumen_ml integer,
  grado_alcohol numeric(4,2),
  precio_compra numeric(12,2) not null default 0,
  precio_venta numeric(12,2) not null default 0,
  stock integer not null default 0,
  stock_minimo integer not null default 5,
  activo boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_productos_codigo on productos(codigo);
create index if not exists idx_productos_nombre on productos(nombre);

-- =====================================================
-- Tabla de clientes
-- =====================================================
create table if not exists clientes (
  id uuid primary key default uuid_generate_v4(),
  documento text unique,
  nombre text not null,
  telefono text,
  email text,
  direccion text,
  created_at timestamptz default now()
);

-- =====================================================
-- Tabla de facturas
-- =====================================================
create table if not exists facturas (
  id uuid primary key default uuid_generate_v4(),
  numero serial unique,
  cliente_id uuid references clientes(id) on delete set null,
  fecha timestamptz default now(),
  subtotal numeric(12,2) not null default 0,
  impuesto numeric(12,2) not null default 0,
  total numeric(12,2) not null default 0,
  metodo_pago text default 'efectivo' check (metodo_pago in ('efectivo','tarjeta','transferencia','otro')),
  estado text default 'pagada' check (estado in ('pagada','pendiente','anulada')),
  notas text,
  created_at timestamptz default now()
);

create index if not exists idx_facturas_fecha on facturas(fecha desc);
create index if not exists idx_facturas_cliente on facturas(cliente_id);

-- =====================================================
-- Tabla de detalle de factura
-- =====================================================
create table if not exists factura_items (
  id uuid primary key default uuid_generate_v4(),
  factura_id uuid not null references facturas(id) on delete cascade,
  producto_id uuid references productos(id) on delete set null,
  descripcion text not null,
  cantidad integer not null check (cantidad > 0),
  precio_unitario numeric(12,2) not null,
  subtotal numeric(12,2) not null
);

create index if not exists idx_factura_items_factura on factura_items(factura_id);

-- =====================================================
-- Trigger: descontar stock al crear un item de factura
-- =====================================================
create or replace function descontar_stock()
returns trigger as $$
begin
  if new.producto_id is not null then
    update productos
       set stock = stock - new.cantidad,
           updated_at = now()
     where id = new.producto_id;
  end if;
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_descontar_stock on factura_items;
create trigger trg_descontar_stock
after insert on factura_items
for each row execute function descontar_stock();

-- =====================================================
-- Vista: ventas del día
-- =====================================================
create or replace view ventas_hoy as
select
  count(*) as total_facturas,
  coalesce(sum(total),0) as total_ventas
from facturas
where date(fecha) = current_date and estado = 'pagada';

-- =====================================================
-- Datos semilla
-- =====================================================
insert into categorias (nombre, descripcion) values
  ('Cerveza', 'Cervezas nacionales e importadas'),
  ('Vino', 'Vinos tintos, blancos y rosados'),
  ('Ron', 'Rones añejos y blancos'),
  ('Whisky', 'Whiskys escoceses, americanos e irlandeses'),
  ('Aguardiente', 'Aguardientes nacionales'),
  ('Tequila', 'Tequilas y mezcales'),
  ('Vodka', 'Vodkas premium y estándar')
on conflict (nombre) do nothing;

-- =====================================================
-- Row Level Security (opcional pero recomendado)
-- =====================================================
alter table productos enable row level security;
alter table clientes enable row level security;
alter table facturas enable row level security;
alter table factura_items enable row level security;
alter table categorias enable row level security;

-- Políticas permisivas para usuarios autenticados
create policy "auth_read_productos" on productos for select to authenticated using (true);
create policy "auth_write_productos" on productos for all to authenticated using (true) with check (true);

create policy "auth_read_clientes" on clientes for select to authenticated using (true);
create policy "auth_write_clientes" on clientes for all to authenticated using (true) with check (true);

create policy "auth_read_facturas" on facturas for select to authenticated using (true);
create policy "auth_write_facturas" on facturas for all to authenticated using (true) with check (true);

create policy "auth_read_items" on factura_items for select to authenticated using (true);
create policy "auth_write_items" on factura_items for all to authenticated using (true) with check (true);

create policy "auth_read_cat" on categorias for select to authenticated using (true);
create policy "auth_write_cat" on categorias for all to authenticated using (true) with check (true);
