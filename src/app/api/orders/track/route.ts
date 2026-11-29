import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabase/server';

export async function GET(req: NextRequest) {
  const orderNumber = req.nextUrl.searchParams.get('orderNumber')?.trim();
  const mobile = req.nextUrl.searchParams.get('mobile')?.trim();
  if (!orderNumber || !mobile) {
    return NextResponse.json({ error: 'Order ID and mobile number are required.' }, { status: 400 });
  }
  const supabase = getServiceSupabase();
  const { data: order, error } = await supabase
    .from('orders')
    .select('order_number, created_at, order_status, payment_status, payment_method, total_paise, shipping_address')
    .eq('order_number', orderNumber)
    .eq('customer_mobile', mobile)
    .single();
  if (error || !order) return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
  return NextResponse.json({ order });
}
