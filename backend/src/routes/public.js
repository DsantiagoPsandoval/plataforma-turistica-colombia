import { Router } from 'express';
import { dataStore } from '../services/dataStore.js';
import { getWompiPublicStatus } from '../services/wompiService.js';
import { contactMessageSchema } from '../utils/validators.js';
import { sanitizeEmail, sanitizePhone, sanitizeText } from '../utils/sanitize.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    database_mode: dataStore.getMode(),
    payment_gateway: getWompiPublicStatus(),
  });
});

router.get('/config', async (_req, res, next) => {
  try {
    const company = await dataStore.getCompanySettings();
    res.json({
      company,
      database_mode: dataStore.getMode(),
      payment_gateway: getWompiPublicStatus(),
    });
  } catch (err) {
    next(err);
  }
});

router.get('/destinations', async (req, res, next) => {
  try {
    const { region, search, featured } = req.query;
    let items = await dataStore.listDestinations({ includeInactive: false });

    if (region && region !== 'Todas') {
      items = items.filter((d) => d.region.toLowerCase() === String(region).toLowerCase());
    }
    if (featured === 'true') {
      items = items.filter((d) => d.featured);
    }
    if (search) {
      const q = String(search).trim().toLowerCase();
      items = items.filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.location.toLowerCase().includes(q) ||
          d.short_description.toLowerCase().includes(q) ||
          d.region.toLowerCase().includes(q)
      );
    }

    res.json({ destinations: items });
  } catch (err) {
    next(err);
  }
});

router.get('/destinations/:idOrSlug', async (req, res, next) => {
  try {
    const destination = await dataStore.getDestinationByIdOrSlug(req.params.idOrSlug);
    if (!destination || !destination.active) {
      return res.status(404).json({ error: 'Destino no encontrado.' });
    }
    res.json({ destination });
  } catch (err) {
    next(err);
  }
});

router.get('/vehicles', async (req, res, next) => {
  try {
    const { minCapacity, available } = req.query;
    let items = await dataStore.listVehicles({ includeInactive: false });

    if (available === 'true') {
      items = items.filter((v) => v.available);
    }
    if (minCapacity) {
      const min = Number(minCapacity);
      if (!Number.isNaN(min) && min > 0) {
        items = items.filter((v) => v.capacity >= min);
      }
    }

    res.json({ vehicles: items });
  } catch (err) {
    next(err);
  }
});

router.post('/contact', async (req, res, next) => {
  try {
    const parsed = contactMessageSchema.parse(req.body);
    const saved = await dataStore.createContactMessage({
      name: sanitizeText(parsed.name, 120),
      email: sanitizeEmail(parsed.email),
      phone: sanitizePhone(parsed.phone || ''),
      subject: sanitizeText(parsed.subject, 160),
      message: sanitizeText(parsed.message, 2000),
    });

    res.status(201).json({
      message: 'Tu mensaje fue recibido correctamente. Nuestro equipo te responderá muy pronto.',
      contact_id: saved.id,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
