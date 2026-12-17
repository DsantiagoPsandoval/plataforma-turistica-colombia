# Plataforma Web Turística – Colombia

Plataforma web completa, moderna y lista para producción para una empresa colombiana de turismo, transporte especial de pasajeros y recorridos turísticos por Colombia.

## Características principales
- **Identidad visual oficial de Colombia**: Paleta verde natural (`#176B45`), amarillo colombiano (`#F5C542`), azul profundo (`#123B5D`), blanco (`#FFFFFF`) y gris claro (`#F4F6F5`).
- **Inicio con buscador**: Hero panorámico *"Colombia, un destino por descubrir"*, buscador de destinos por nombre/departamento/región/actividad, 5 regiones turísticas, destinos destacados, experiencias, gastronomía, cultura y testimonios.
- **20 destinos en las 5 regiones**: Caribe (Cartagena, Santa Marta, Parque Tayrona, La Guajira, San Andrés), Andina (Bogotá, Medellín, Villa de Leyva, Eje Cafetero, Santander, Barichara, Cañón del Chicamocha), Pacífica (Nuquí, Bahía Solano, Buenaventura), Amazonía (Leticia, PNN Amacayacu) y Orinoquía (Caño Cristales, Villavicencio, Llanos Orientales). Cada destino cuenta con página individual, galería con lightbox ampliado, favoritos, compartir y destinos relacionados.
- **8 categorías de experiencias (`/experiencias`)**: Aventura, Ecoturismo, Turismo cultural, Turismo gastronómico, Turismo de playa, Turismo histórico, Turismo rural y Turismo de naturaleza con filtros por categoría, región y destino.
- **Gastronomía colombiana (`/gastronomia`)**: Bandeja paisa, Ajiaco santafereño, Arepas colombianas, Lechona, Mute santandereano, Hormigas culonas, Sancocho, Cazuela de mariscos y Pandebono.
- **Cultura y tradiciones (`/cultura`)**, **Favoritos (`/favoritos`)**, **Transporte turístico (`/vehiculos`)**, **Reservas (`/reservar`)** y **Panel Administrativo (`/admin`)**.
- **Despliegue automático en GitHub Pages**: Workflow [.github/workflows/deploy-pages.yml](.github/workflows/deploy-pages.yml) que compila React + Vite y publica `frontend/dist`.

## Publicar en GitHub Pages (Importante)
Para que `https://dsantiagopsandoval.github.io/plataforma-turistica-colombia/` muestre la aplicación web y **no** los archivos Markdown:
1. Ve a tu repositorio en GitHub -> **Settings -> Pages**.
2. En **Build and deployment -> Source**, cambia de *Deploy from a branch* a **GitHub Actions**.
3. Cada `git push` a `main` compilará y publicará la web automáticamente en 1-2 minutos.

## Arquitectura
- **Frontend**: React + Vite + TypeScript + Tailwind CSS + Lucide Icons (`frontend/`)
- **Backend**: Node.js + Express + Zod + Helmet + CORS + Rate Limit (`backend/`)
- **Base de datos / Auth / Storage**: Supabase PostgreSQL, Supabase Auth y Supabase Storage (`supabase/schema.sql`), con modo demo local automático para desarrollo sin credenciales.

## Instalación rápida

```bash
# 1. Instalar dependencias de backend y frontend
npm run install:all

# 2. Configurar variables de entorno
cp .env.example backend/.env
# (Opcional) crea frontend/.env con VITE_API_URL=http://localhost:4000/api
```

Para pruebas locales sin Supabase, define en `backend/.env`:
```env
ALLOW_LOCAL_DEMO=true
LOCAL_JWT_SECRET=clave_secreta_de_desarrollo_minimo_32_caracteres
LOCAL_ADMIN_EMAIL=admin@ejemplo.com
LOCAL_ADMIN_PASSWORD=TuPasswordSegura123
```

```bash
# 3. Ejecutar backend (puerto 4000)
npm run dev:backend

# 4. En otra terminal, ejecutar frontend (puerto 5173)
npm run dev:frontend
```

## Documentación técnica
- [Configuración de Supabase (PostgreSQL, Auth, RLS, Storage)](docs/SUPABASE_SETUP.md)
- [Configuración de Wompi Colombia (Sandbox, Producción y Webhooks)](docs/WOMPI_SETUP.md)
- [Dominio propio por 3 años, SSL y despliegue](docs/DEPLOYMENT.md)
