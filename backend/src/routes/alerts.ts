import { Hono } from 'hono';

interface Alert {
  id: string;
  address: string;
  type: 'whale' | 'concentration';
  threshold: number;
  webhook?: string;
  createdAt: number;
}

const alertsStore = new Map<string, Alert>();
const alertsRouter = new Hono();

alertsRouter.post('/', async (c) => {
  const body = (await c.req.json()) as {
    address?: string;
    type?: string;
    threshold?: number;
    webhook?: string;
  };

  const { address, type, threshold, webhook } = body;

  if (!address || typeof address !== 'string') {
    return c.json({ error: 'Valid address is required' }, 400);
  }

  if (!type || !['whale', 'concentration'].includes(type)) {
    return c.json({ error: 'type must be "whale" or "concentration"' }, 400);
  }

  if (threshold === undefined || typeof threshold !== 'number' || threshold <= 0) {
    return c.json({ error: 'threshold must be a positive number' }, 400);
  }

  const id = crypto.randomUUID().slice(0, 12);
  const alert: Alert = {
    id,
    address,
    type: type as Alert['type'],
    threshold,
    webhook,
    createdAt: Date.now(),
  };

  alertsStore.set(id, alert);

  return c.json({ alert }, 201);
});

alertsRouter.get('/', async (c) => {
  const alerts = Array.from(alertsStore.values()).sort(
    (a, b) => b.createdAt - a.createdAt,
  );
  return c.json({ alerts, total: alerts.length });
});

alertsRouter.delete('/:id', async (c) => {
  const id = c.req.param('id');

  if (!alertsStore.has(id)) {
    return c.json({ error: 'Alert not found' }, 404);
  }

  alertsStore.delete(id);
  return c.json({ message: 'Alert removed', id });
});

export { alertsRouter };
