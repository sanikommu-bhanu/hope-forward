// Razorpay integration helper
// Docs: https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/

export function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (document.getElementById('razorpay-script')) { resolve(true); return; }
    const script = document.createElement('script');
    script.id = 'razorpay-script';
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export async function initiateRazorpayPayment({
  amount,        // in paise (₹500 = 50000)
  orderId,       // from your backend
  programTitle,
  ngoName,
  userName,
  userEmail,
  userPhone,
  method,        // 'upi' | 'card' | 'netbanking' | 'wallet'
  onSuccess,
  onFailure,
}) {
  const loaded = await loadRazorpayScript();
  if (!loaded) { onFailure('Failed to load payment gateway'); return; }

  const options = {
    key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    amount,
    currency: 'INR',
    name: 'HopeForward',
    description: `Donation to ${programTitle} by ${ngoName}`,
    image: '/logo.png',
    order_id: orderId,
    prefill: {
      name: userName,
      email: userEmail,
      contact: userPhone || '',
    },
    notes: {
      program: programTitle,
      ngo: ngoName,
      platform: 'HopeForward',
    },
    theme: {
      color: '#16a34a',
      hide_topbar: false,
    },
    config: {
      display: {
        blocks: {
          utib: { name: 'Pay via UPI', instruments: [{ method: 'upi' }] },
          rupay: { name: 'Pay via RuPay', instruments: [{ method: 'card', issuers: ['HDFC', 'SBI', 'ICICI'], card_type: ['debit'] }] },
          other: { name: 'Other Payment Methods' },
        },
        sequence: method === 'upi' ? ['block.utib', 'block.other'] : ['block.other', 'block.utib'],
        preferences: { show_default_blocks: true },
      },
    },
    handler: async function (response) {
      // Verify payment server-side
      try {
        const verify = await fetch('/api/payment/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          }),
        });
        const data = await verify.json();
        if (data.success) {
          onSuccess({ ...response, amount: amount / 100 });
        } else {
          onFailure('Payment verification failed. Please contact support.');
        }
      } catch {
        onFailure('Verification error. Your bank may have been debited — please check.');
      }
    },
    modal: {
      ondismiss: () => onFailure('Payment cancelled'),
    },
  };

  const rzp = new window.Razorpay(options);
  rzp.on('payment.failed', (resp) => {
    onFailure(resp.error?.description || 'Payment failed');
  });
  rzp.open();
}
