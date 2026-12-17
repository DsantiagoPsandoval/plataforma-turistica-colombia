# Configuración de Supabase (PostgreSQL, Auth y Storage)

Esta guía explica cómo conectar la plataforma turística con **Supabase** para producción.

## 1. Crear el proyecto en Supabase
1. Ingresa a [https://supabase.com/dashboard](https://supabase.com/dashboard) y crea un nuevo proyecto (recomendado región `us-east-1` por menor latencia desde Colombia).
2. Ve a **Project Settings -> API** y copia:
   - `Project URL` → `SUPABASE_URL` y `VITE_SUPABASE_URL`
   - `anon public key` → `SUPABASE_ANON_KEY` y `VITE_SUPABASE_ANON_KEY`
   - `service_role secret key` → `SUPABASE_SERVICE_ROLE_KEY` (**SOLO en el backend**, nunca en el frontend)

## 2. Ejecutar el esquema de base de datos y políticas RLS
1. En el menú lateral de Supabase, abre **SQL Editor**.
2. Crea una nueva consulta, pega el contenido completo de [`supabase/schema.sql`](../supabase/schema.sql) y presiona **Run**.
3. Esto creará automáticamente:
   - Tablas: `company_settings`, `destinations`, `vehicles`, `bookings`, `payments`, `contact_messages`, `admin_users`.
   - Índices, triggers `updated_at` y políticas **Row Level Security (RLS)**.
   - Bucket público de almacenamiento `turismo-media` con políticas de lectura pública y escritura exclusiva para administradores.
   - Datos iniciales de demostración (10 destinos de Colombia y 6 vehículos turísticos).

## 3. Crear la cuenta del Administrador
1. Ve a **Authentication -> Users -> Add User** y crea el correo y contraseña del administrador de la empresa (marca **Auto Confirm User**).
2. Copia el `User UID` generado.
3. Ejecuta en **SQL Editor**:

```sql
INSERT INTO public.admin_users (user_id, email, full_name, role)
VALUES (
  'PEGA-AQUI-EL-UUID-DEL-USUARIO',
  'admin@tudominio.com.co',
  'Administrador General',
  'superadmin'
);
```

4. A partir de este momento, únicamente los usuarios registrados en `public.admin_users` podrán ingresar a `/admin` y consumir las rutas `/api/admin/*`.

## 4. Verificación
Al iniciar el backend con `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY` configurados en `backend/.env`, la consola mostrará:
```
Base de datos: SUPABASE
```
Y todas las reservas, pagos, destinos, vehículos e imágenes subidas quedarán almacenadas en Supabase PostgreSQL y Supabase Storage.
