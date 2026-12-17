# Guía de Dominio Propio (3 Años) y Despliegue a Producción

Esta guía detalla cómo publicar la plataforma con dominio propio, HTTPS/SSL automático y redirección correcta entre `www` y dominio raíz.

## 1. Adquisición de dominio propio por 3 años
1. Registra tu dominio `.com.co` o `.com` en un registrador confiable (Cloudflare Registrar, Namecheap, GoDaddy o Mi.com.co) seleccionando un periodo de **3 años** con renovación automática y privacidad WHOIS.
2. Recomendación: delega los servidores DNS a **Cloudflare** (plan gratuito) para obtener DNS ultrarrápido, protección DDoS y certificados SSL automáticos.

## 2. Despliegue del Backend (Node.js + Express)
Opciones recomendadas: **Render**, **Railway** o **Fly.io**.
1. Conecta el repositorio y selecciona el directorio raíz `backend`.
2. Comando de inicio: `npm start`.
3. Configura todas las variables de entorno de `.env.example`:
   - `NODE_ENV=production`
   - `ALLOW_LOCAL_DEMO=false`
   - `FRONTEND_URL=https://tudominio.com.co`
   - `BACKEND_PUBLIC_URL=https://api.tudominio.com.co`
   - `CORS_ORIGIN=https://tudominio.com.co,https://www.tudominio.com.co`
   - Variables de `SUPABASE_*` y `WOMPI_*`
4. Asocia el subdominio `api.tudominio.com.co` (registro `CNAME` en tu DNS) y verifica que SSL/HTTPS quede activo.

## 3. Despliegue del Frontend (React + Vite en Vercel)
1. Importa el repositorio en [Vercel](https://vercel.com) seleccionando `frontend` como **Root Directory**.
2. Framework Preset: **Vite** (`npm run build`, output `dist`).
3. Configura las variables de entorno públicas:
   - `VITE_API_URL=https://api.tudominio.com.co/api`
   - `VITE_SUPABASE_URL=https://tu-proyecto.supabase.co`
   - `VITE_SUPABASE_ANON_KEY=tu_anon_key`
   - `VITE_SITE_URL=https://tudominio.com.co`
4. El archivo `frontend/vercel.json` ya incluye:
   - Rewrites SPA para React Router.
   - Cabeceras de seguridad (`Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`).

## 4. Conectar dominio, SSL y redirección `www` <-> raíz
En Vercel (**Settings -> Domains**):
1. Agrega `tudominio.com.co` (dominio principal) y `www.tudominio.com.co`.
2. Configura `www.tudominio.com.co` con **Redirect 308 Permanent -> `https://tudominio.com.co`**.
3. En tu proveedor DNS crea:
   - Registro `A` para `@` apuntando a `76.76.21.21` (IP oficial de Vercel)
   - Registro `CNAME` para `www` apuntando a `cname.vercel-dns.com`
4. Vercel aprovisionará automáticamente el certificado **SSL/TLS (Let's Encrypt)** con renovación automática y redirección forzada HTTP -> HTTPS.

## 5. SEO antes de lanzar
1. Reemplaza `https://tudominio.com.co` por tu dominio real en:
   - `frontend/public/robots.txt`
   - `frontend/public/sitemap.xml`
2. Registra tu sitio y envía `https://tudominio.com.co/sitemap.xml` en **Google Search Console**.
3. Desde el **Panel Administrativo -> Empresa**, actualiza el nombre comercial, logotipo, teléfono, WhatsApp, dirección y desmarca la casilla *"Mostrar barra de aviso Información de demostración"*.
