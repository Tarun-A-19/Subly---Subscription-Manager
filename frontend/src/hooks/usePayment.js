import { useMutation } from '@tanstack/react-query';
import api from '../api/axios';
import { toast } from 'react-hot-toast';

export function useRazorpay() {
  const createOrderMutation = useMutation({
    mutationFn: (orderData) =>
      api.post('/payments/create-order', orderData).then(r => r.data)
  });

  const verifyMutation = useMutation({
    mutationFn: (verifyData) =>
      api.post('/payments/verify', verifyData).then(r => r.data)
  });

  const initiatePayment = async ({
    subscription_id,
    mobile_subscription_id,
    description,
    onSuccess,
    onFailure
  }) => {
    try {
      const order = await createOrderMutation.mutateAsync({
        subscription_id,
        mobile_subscription_id
      });

      // Load Razorpay checkout script if not already loaded
      if (!window.Razorpay) {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        document.body.appendChild(script);
        await new Promise((resolve, reject) => {
          script.onload = resolve;
          script.onerror = reject;
        });
      }

      const rzp = new window.Razorpay({
        key: order.key_id,
        amount: order.amount,
        currency: 'INR',
        order_id: order.order_id,
        name: 'Subly',
        description: description,
        prefill: {
          name: order.prefill_name,
          email: order.prefill_email
        },
        theme: { color: '#7C3AED' },
        handler: async (response) => {
          try {
            const result = await verifyMutation.mutateAsync({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            });
            toast.success('Payment verified! Recharge processing... 🎉');
            onSuccess?.(result);
          } catch (err) {
            toast.error('Payment verification failed');
            onFailure?.(err);
          }
        },
        modal: {
          ondismiss: () => {
            toast('Payment cancelled', { icon: 'ℹ️' });
            onFailure?.({ cancelled: true });
          }
        }
      });

      rzp.open();

    } catch (err) {
      toast.error('Could not initiate payment');
      onFailure?.(err);
    }
  };

  return {
    initiatePayment,
    isLoading: createOrderMutation.isPending || verifyMutation.isPending
  };
}
