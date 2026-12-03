import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const order = await req.json();
    const itemsText = (order.items || [])
      .map((i: { name: string; weight: string; qty: number; price: number }) => `• ${i.name} (${i.weight}) × ${i.qty} = ₹${i.price * i.qty}`)
      .join('\n');

    const addr = order.address || {};
    const addressLine = `${addr.house || ''}, ${addr.street || ''}, ${addr.city || ''}, ${addr.state || ''} - ${addr.pin || ''}`;

    const summaryText =
      `🛒 NEW ORDER — Prava Farms\n` +
      `Order ID: ${order.id}\n` +
      `Customer: ${order.customerName}\n` +
      `Mobile: ${order.mobile}\n` +
      `Email: ${order.email}\n` +
      `Payment: ${order.paymentMethod} (${order.paymentStatus})\n` +
      `Total: ₹${Number(order.total || 0).toLocaleString('en-IN')}\n` +
      `Address: ${addressLine}\n\n` +
      `Items:\n${itemsText}`;

    const results: Record<string, boolean> = {
      adminEmail: false,
      customerEmail: false,
      phoneAlert: false,
    };

    // 1. Email Notifications via Resend (Admin + Customer)
    const resendKey = process.env.RESEND_API_KEY;
    const adminEmail = process.env.ADMIN_EMAIL;
    const fromEmail = process.env.RESEND_FROM_EMAIL || 'Prava Farms <onboarding@resend.dev>';

    if (resendKey && adminEmail) {
      const r1 = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: fromEmail,
          to: [adminEmail],
          subject: `New Prava Farms Order ${order.id} — ₹${order.total}`,
          text: summaryText,
        }),
      });
      results.adminEmail = r1.ok;
    }

    if (resendKey && order.email) {
      const r2 = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: fromEmail,
          to: [order.email],
          subject: `Order Confirmed: ${order.id} — Prava Farms`,
          text: `Thank you for shopping with Prava Farms, ${order.customerName}!\n\n${summaryText}`,
        }),
      });
      results.customerEmail = r2.ok;
    }

    // 2A. Instant Mobile Phone Alert via WhatsApp Cloud API (if configured)
    const waToken = process.env.WHATSAPP_ACCESS_TOKEN;
    const waPhoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    const adminWa = process.env.ADMIN_WHATSAPP_NUMBER; // e.g. 919876543210
    if (waToken && waPhoneId && adminWa) {
      const rWa = await fetch(`https://graph.facebook.com/v20.0/${waPhoneId}/messages`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${waToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: adminWa,
          type: 'text',
          text: { body: summaryText },
        }),
      });
      if (rWa.ok) results.phoneAlert = true;
    }

    // 2B. Free Instant Mobile Phone Alert via Telegram Bot (if configured)
    const tgToken = process.env.TELEGRAM_BOT_TOKEN;
    const tgChatId = process.env.TELEGRAM_CHAT_ID;
    if (tgToken && tgChatId) {
      const rTg = await fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: tgChatId, text: summaryText }),
      });
      if (rTg.ok) results.phoneAlert = true;
    }

    return NextResponse.json({ ok: true, results });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Notify failed' }, { status: 500 });
  }
}
