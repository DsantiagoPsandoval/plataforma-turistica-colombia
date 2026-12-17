# Configuración de Pagos en Línea con Wompi Colombia

La plataforma integra **Wompi Colombia** (PSE, tarjetas de crédito y débito, Nequi y Botón Bancolombia) con verificación criptográfica estricta en el servidor.

## 1. Obtener credenciales (Sandbox y Producción)
1. Crea tu cuenta de pruebas en [https://sandbox.wompi.co](https://sandbox.wompi.co) (o producción en [https://comercios.wompi.co](https://comercios.wompi.co)).
2. En el menú **Desarrolladores**, obtén las 4 llaves:
   - **Llave pública** (`pub_test_...` o `pub_prod_...`) → `WOMPI_PUBLIC_KEY`
   - **Llave privada** (`prv_test_...` o `prv_prod_...`) → `WOMPI_PRIVATE_KEY`
   - **Secreto de integridad** (`test_integrity_...` o `prod_integrity_...`) → `WOMPI_INTEGRITY_SECRET`
   - **Secreto de eventos** (`test_events_...` o `prod_events_...`) → `WOMPI_EVENTS_SECRET`

> **IMPORTANTE DE SEGURIDAD:** Todas estas llaves se configuran únicamente en `backend/.env`. Nunca expongas llaves privadas ni secretos de integridad/eventos en el frontend.

## 2. Configurar variables de entorno en el backend
```env
WOMPI_ENV=sandbox
WOMPI_PUBLIC_KEY=pub_test_...
WOMPI_PRIVATE_KEY=prv_test_...
WOMPI_INTEGRITY_SECRET=test_integrity_...
WOMPI_EVENTS_SECRET=test_events_...
```
Para pasar a pagos reales cambia `WOMPI_ENV=production` y reemplaza por las llaves `prod_*`.

## 3. Configurar el Webhook en el panel de Wompi
1. En **Desarrolladores -> Seguimiento de transacciones (URL de eventos)** ingresa la URL pública de tu backend:
   ```
   https://api.tudominio.com.co/api/webhooks/wompi
   ```
2. Cada vez que una transacción cambie de estado (`APPROVED`, `DECLINED`, `VOIDED`, `ERROR`), Wompi enviará un `POST` firmado a ese endpoint.

## 4. Cómo funciona la seguridad del pago
1. El backend calcula el monto total en centavos COP y genera la firma de integridad oficial:
   `SHA256(reference + amountInCents + "COP" + WOMPI_INTEGRITY_SECRET)`.
2. El cliente es redirigido al Checkout seguro oficial de Wompi (`https://checkout.wompi.co/p/`). **No se capturan ni almacenan datos de tarjetas bancarias.**
3. Al recibir el webhook en `POST /api/webhooks/wompi`, el backend valida la firma criptográfica `SHA-256` con `WOMPI_EVENTS_SECRET` usando comparación de tiempo constante (`timingSafeEqual`).
4. También cuando el usuario regresa a `/pago/resultado?id=...`, el backend consulta servidor-a-servidor la API de Wompi (`GET /v1/transactions/:id`). Nunca se confía en los parámetros del navegador.
5. La reserva pasa a estado **Pagada** únicamente cuando el pago es verificado como `APPROVED` y el monto coincide exactamente con la reserva.
6. Si no existen credenciales configuradas, el sistema entra automáticamente en **Modo de Pruebas claramente identificado**, dejando los intentos en estado `pendiente` y nunca aprobando pagos ficticios.
