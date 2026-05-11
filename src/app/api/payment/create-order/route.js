import { NextResponse } from 'next/server';

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const { amount, programId, programTitle, ngoName, donorName, donorEmail } = body;

  if (!amount || amount < 100) {
    return NextResponse.json({ error: 'Minimum donation is ₹100' }, { status: 400 });
  }

  // Check if Razorpay keys are configured
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  const isDemo = !keyId || !keySecret || keyId.includes('xxxx') || keySecret.includes('xxxx');

  if (isDemo) {
    // Demo mode — simulate order creation
    return NextResponse.json({
      success: true,
      orderId: `order_demo_${Date.now()}`,
      amount: amount * 100,
      currency: 'INR',
      receipt: `hf_demo_${programId}`,
      isDemo: true,
    });
  }

  try {
    // Dynamically import Razorpay (server-side only)
    const Razorpay = (await import('razorpay')).default;
    const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });

    const order = await razorpay.orders.create({
      amount: amount * 100,
      currency: 'INR',
      receipt: `hf_${programId}_${Date.now()}`,
      notes: {
        program_id: programId,
        program_title: programTitle,
        ngo: ngoName,
        donor_name: donorName,
        donor_email: donorEmail,
        platform: 'HopeForward',
      },
    });

    return NextResponse.json({
      success: true,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      receipt: order.receipt,
    });
  } catch (err) {
    console.error('Razorpay order error:', err);
    return NextResponse.json({ error: 'Failed to create payment order', details: err.message }, { status: 500 });
  }
}
