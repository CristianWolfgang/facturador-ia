import { afterEach, describe, expect, it } from 'vitest';
import { prisma } from '@/lib/prisma';

// Datos de prueba: se borran al terminar cada prueba.
const TEST_PHONE = '584120000001';

async function cleanUp(): Promise<void> {
  await prisma.order.deleteMany({ where: { customerPhone: TEST_PHONE } });
  await prisma.session.deleteMany({ where: { phone: TEST_PHONE } });
}

afterEach(cleanUp);

describe('base de datos: migración inicial', () => {
  it('deja la fila única de ajustes con sus valores por defecto', async () => {
    const settings = await prisma.settings.findUnique({ where: { id: 1 } });

    expect(settings).not.toBeNull();
    expect(settings?.restaurantName).toBeNull();
    expect(settings?.deliveryEnabled).toBe(false);
    expect(settings?.minDeliveryCostCents).toBe(0);
    expect(settings?.deliveryCostMode).toBe('ask_operator');
    expect(settings?.aiTone).toBe('formal');
    expect(await prisma.settings.count()).toBe(1);
  });

  it('deja las 3 FAQ base', async () => {
    const faqs = await prisma.faq.findMany({ where: { isBase: true }, orderBy: { key: 'asc' } });

    expect(faqs.map((faq) => faq.key)).toEqual(['address', 'hours', 'how_to_pay']);
    for (const faq of faqs) {
      expect(faq.question.length).toBeGreaterThan(0);
      expect(faq.answer).toBeNull();
      expect(faq.mode).toBe('fixed_text');
    }
  });

  it('deja las 14 claves base de mensajes configurables', async () => {
    const messages = await prisma.configurableMessage.findMany({ orderBy: { key: 'asc' } });

    expect(messages.map((message) => message.key)).toEqual([
      'attending_you',
      'min_delivery_cost',
      'notice_awaiting_payment',
      'notice_cancelled',
      'notice_delivered',
      'notice_on_the_way',
      'notice_payment_confirmed',
      'notice_payment_review',
      'notice_ready_pickup',
      'payment_review',
      'session_expired',
      'sorry_for_delay',
      'wait',
      'welcome',
    ]);
    for (const message of messages) {
      expect(message.text.trim().length).toBeGreaterThan(0);
    }
  });

  it('no permite dos sesiones con el mismo teléfono', async () => {
    await prisma.session.create({ data: { phone: TEST_PHONE } });

    await expect(prisma.session.create({ data: { phone: TEST_PHONE } })).rejects.toThrow();
  });

  it('borra los ítems del pedido cuando se borra el pedido', async () => {
    const session = await prisma.session.create({ data: { phone: TEST_PHONE } });
    const order = await prisma.order.create({
      data: {
        sessionId: session.id,
        customerPhone: TEST_PHONE,
        deliveryType: 'pickup',
        exchangeRateBsPerUsdCents: 94923,
        totalUsdCents: 550,
        totalBsCents: 522077,
        status: 'pending_approval',
        items: {
          create: { name: 'Pizza', unitPriceCents: 550, quantity: 1 },
        },
      },
    });

    await prisma.order.delete({ where: { id: order.id } });

    expect(await prisma.orderItem.count({ where: { orderId: order.id } })).toBe(0);
    const kept = await prisma.session.findUnique({ where: { id: session.id } });
    expect(kept).not.toBeNull();
  });
});
