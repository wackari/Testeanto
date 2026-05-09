# 🍷 Sistema de Facturación para Licorería

Aplicación web para gestionar productos, clientes y facturación en una licorería, construida con **Angular 18** (standalone components) y **Supabase** como backend.

## ✨ Funcionalidades

- **Dashboard** con ventas del día, productos activos y alertas de bajo stock
- **Catálogo de productos** con CRUD completo (nombre, marca, volumen, grado de alcohol, precios, stock)
- **Gestión de clientes** (documento, nombre, teléfono, email, dirección)
- **Punto de venta / Facturación** con búsqueda rápida, carrito, cálculo automático de impuestos y descuento de stock
- **Listado de facturas** con vista de detalle estilo ticket e impresión
- **Anulación** de facturas
- **Categorías** preconfiguradas (cerveza, vino, ron, whisky, aguardiente, tequila, vodka)

## 🛠️ Requisitos

- Node.js 18+
- Cuenta gratuita en [Supabase](https://app.supabase.com)

## 🚀 Configuración

### 1. Crear proyecto en Supabase

1. Entra a [app.supabase.com](https://app.supabase.com) y crea un nuevo proyecto.
2. En el panel del proyecto, ve a **SQL Editor** y ejecuta el contenido de `supabase/schema.sql`. Esto crea las tablas, triggers, vistas y políticas RLS.
3. Ve a **Settings → API** y copia:
   - `Project URL`
   - `anon public key`

### 2. Configurar la app

Edita `src/environments/environment.ts` y reemplaza:

```ts
export const environment = {
  production: false,
  supabaseUrl: 'https://TU_PROYECTO.supabase.co',
  supabaseAnonKey: 'TU_ANON_KEY',
  taxRate: 0.19,    // ajusta según tu país (0.16 MX, 0.21 ES, etc.)
  currency: 'COP'   // código ISO de tu moneda
};
```

### 3. Instalar y ejecutar

```bash
npm install
npm start
```

La app quedará disponible en [http://localhost:4200](http://localhost:4200).

### 4. Autenticación

El esquema activa Row Level Security solo para usuarios autenticados. Para el MVP puedes:

- **Opción A (rápida):** Comentar las líneas de RLS en `supabase/schema.sql` o cambiar las políticas a `to anon`.
- **Opción B (recomendada):** Crear un usuario en **Authentication → Users** de Supabase y añadir un login en la app.

## 📂 Estructura

```
.
├── supabase/
│   └── schema.sql              # Esquema de BD + triggers + políticas
├── src/
│   ├── environments/
│   │   └── environment.ts      # Credenciales Supabase y config
│   ├── app/
│   │   ├── services/
│   │   │   ├── supabase.service.ts
│   │   │   ├── productos.service.ts
│   │   │   ├── clientes.service.ts
│   │   │   └── facturas.service.ts
│   │   ├── pages/
│   │   │   ├── dashboard/
│   │   │   ├── productos/
│   │   │   ├── clientes/
│   │   │   ├── facturar/      # Punto de venta
│   │   │   └── facturas/      # Listado y ticket
│   │   ├── models.ts
│   │   ├── app.component.ts
│   │   ├── app.config.ts
│   │   └── app.routes.ts
│   ├── index.html
│   ├── main.ts
│   └── styles.css
├── angular.json
├── package.json
└── tsconfig.json
```

## 🧮 Modelo de datos

- **categorias** → tipos de bebida
- **productos** → catálogo (con `stock`, `stock_minimo`, `precio_compra`, `precio_venta`)
- **clientes** → datos de clientes
- **facturas** → cabecera de venta (`numero` autoincremental, `subtotal`, `impuesto`, `total`, `metodo_pago`, `estado`)
- **factura_items** → detalle de cada venta (un trigger descuenta el stock automáticamente)

## 🧪 Flujo de uso

1. Carga productos en **Productos**.
2. (Opcional) Registra clientes en **Clientes**.
3. Ve a **Facturar**, busca productos, agrégalos al carrito, elige método de pago y pulsa **Cobrar**.
4. Consulta el detalle e imprime el ticket desde **Facturas**.

## 🧱 Build de producción

```bash
npm run build
```

Genera artefactos optimizados en `dist/licoreria-billing/`.

## 📝 Licencia

MIT
