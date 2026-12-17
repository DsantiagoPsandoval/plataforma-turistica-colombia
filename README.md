# Plataforma Web Turística – Colombia

Plataforma web completa, moderna y lista para producción para una empresa colombiana de turismo, transporte especial de pasajeros y recorridos turísticos por Colombia.

## Características principales
- **Landing page profesional**: Hero panorámico, presentación de empresa, destinos destacados, experiencias turísticas, flota de vehículos, beneficios, testimonios, preguntas frecuentes y contacto.
- **Catálogo de destinos (10 destinos de Colombia)**: Cartagena, Santa Marta, Parque Tayrona, Medellín, Eje Cafetero, Villa de Leyva, Barichara, Santander (San Gil y Chicamocha), Guatapé y San Andrés. Con buscador y filtro por región.
- **Catálogo de vehículos**: 6 opciones desde SUV 4x4 (4 pax) hasta Bus Gran Turismo (40 pax), con filtro por capacidad y disponibilidad.
- **Sistema de reservas**: Validación en frontend y backend (Zod), prevención de reservas duplicadas, validación de cupos diarios y capacidad de vehículo, código único (`COL-YYYY-XXXXXX`) y consulta de estado en línea (`/consultar-reserva`).
- **Pagos en línea Wompi Colombia**: Firma de integridad SHA-256 en servidor, soporte para PSE, tarjetas, Nequi y Bancolombia, webhook verificado criptográficamente (`POST /api/webhooks/wompi`) y verificación servidor-a-servidor. Sin credenciales, opera en modo de pruebas claramente identificado sin simular aprobaciones falsas.
- **Panel administrativo privado (`/admin`)**: Estadísticas, gestión de reservas y pagos, CRUD de destinos y vehículos, subida de fotografías, gestión de mensajes de contacto y edición completa de datos de la empresa.
- **Integración WhatsApp**: Botón flotante y botones contextuales en Hero, destinos, vehículos, reservas y contacto.
- **SEO y despliegue**: Metadatos Open Graph / Twitter, `robots.txt`, `sitemap.xml`, `vercel.json` y guías completas.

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
