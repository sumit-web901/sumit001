import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabase/server';
import { getRazorpayClient } from '@/lib/razorpay';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const supabase = getServiceSupabase();
    const rzp = getRazorpayClient();
    const amountPaise = Math.max(100, Number(body.amountPaise) || 0);
    const receipt = `PF-${Date.now()}`;
    const rzpOrder = await rzp.orders.create({ amount: amountPaise, currency: 'INR', receipt });
    await supabase.from('orders').insert({
      order_number: receipt,
      customer_name: String(body.customer?.name || 'Customer'),
      customer_email: String(body.customer?.email || ''),
      customer_mobile: String(body.customer?.mobile || ''),
      shipping_address: body.address || {},
      subtotal_paise: amountPaise,
      total_paise: amountPaise,
      payment_method: 'Razorpay',
      payment_status: 'pending',
      razorpay_order_id: rzpOrder.id,
      order_status: 'Order Placed',
    });
    return NextResponse.json({ razorpayOrderId: rzpOrder.id, amount: amountPaise, currency: 'INR', keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to create order';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
