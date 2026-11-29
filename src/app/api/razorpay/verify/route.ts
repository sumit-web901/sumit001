import { NextRequest, NextResponse } from 'next/server';
import { verifyRazorpaySignature } from '@/lib/razorpay';
import { getServiceSupabase } from '@/lib/supabase/server';

export async function POST(req: NextRequest) {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = await req.json();
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json({ error: 'Missing payment verification fields' }, { status: 400 });
    }
    if (!verifyRazorpaySignature(razorpay_order_id, razorpay_payment_id, razorpay_signature)) {
      return NextResponse.json({ error: 'Invalid payment signature' }, { status: 400 });
    }
    const supabase = getServiceSupabase();
    const { data: order, error } = await supabase
      .from('orders')
      .update({ payment_status: 'paid', razorpay_payment_id, razorpay_signature, order_status: 'Order Confirmed' })
      .eq('razorpay_order_id', razorpay_order_id)
      .select('order_number')
      .single();
    if (error || !order) return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    return NextResponse.json({ verified: true, orderNumber: order.order_number });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Verification failed';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
