import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import RazorpayCheckout from 'react-native-razorpay';
import { theme } from '../utils/theme';
import api from '../api/client';
import GlassCard from '../components/GlassCard';
import GradientButton from '../components/GradientButton';
import { getBrandInfo } from '../utils/brandIcons';

export default function RechargeScreen({ route, navigation }) {
  const plan = route.params?.plan;
  const [loading, setLoading] = useState(false);
  const brand = getBrandInfo(plan?.carrier || 'Mobile');

  const handlePay = async () => {
    setLoading(true);
    try {
      // 1. Create Order on Backend
      const orderRes = await api.post('/api/v1/payments/create-order', {
        mobile_subscription_id: plan?.mobile_sub_id || null,
        subscription_id: plan?.subscription_id || null
      });
      const order = orderRes.data;

      // 2. Open Razorpay Checkout
      // In Expo Go, react-native-razorpay exports a JS wrapper, but its internal native module is null.
      if (!RazorpayCheckout || typeof RazorpayCheckout?.open !== 'function' || !require('react-native').NativeModules.RazorpayCheckout) {
        Alert.alert(
          'Unsupported in Expo Go',
          'Razorpay checkout requires a custom native build. Please use the web app to complete the payment or build a standalone app.'
        );
        return;
      }

      const options = {
        description: `${plan?.carrier || 'Subly'} Recharge`,
        image: 'https://cdn.razorpay.com/logos/HhGksT9d0T8jE9_medium.png',
        currency: order.currency,
        key: order.key_id,
        amount: order.amount * 100,
        name: 'Subly',
        order_id: order.order_id,
        prefill: {
          email: order.prefill_email,
        },
        theme: { color: '#14B8A6' }
      };

      const paymentResult = await RazorpayCheckout.open(options);

      // 3. Verify Payment
      await api.post('/api/v1/payments/verify', {
        razorpay_order_id: paymentResult.razorpay_order_id,
        razorpay_payment_id: paymentResult.razorpay_payment_id,
        razorpay_signature: paymentResult.razorpay_signature
      });

      // Honest status message
      Alert.alert(
        'Payment Received',
        'Your payment was successful. Your recharge is currently processing and will reflect soon.',
        [{ text: 'OK', onPress: () => navigation.navigate('Manage') }]
      );
    } catch (err) {
      console.warn("Payment error", err);
      if (err.code !== 'PAYMENT_CANCELLED') {
        Alert.alert('Payment Failed', 'Something went wrong during checkout.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Checkout</Text>
        <Text style={styles.subtitle}>Pay securely via Razorpay</Text>

        <GlassCard variant="glow" style={styles.planCard}>
          <View style={[styles.planIcon, { backgroundColor: brand.color + '20' }]}>
            <Text style={{ fontSize: 32 }}>{brand.emoji}</Text>
          </View>
          <Text style={styles.planName}>{plan?.carrier || 'Carrier'} {plan?.plan_type || 'Prepaid'}</Text>
          <Text style={styles.planPrice}>₹{plan?.price || 299}</Text>
          <Text style={styles.planLabel}>RECHARGE AMOUNT</Text>
        </GlassCard>

        {/* Security badges */}
        <View style={styles.securityRow}>
          <View style={styles.securityBadge}>
            <Text style={styles.securityText}>🔒 Encrypted</Text>
          </View>
          <View style={styles.securityBadge}>
            <Text style={styles.securityText}>🛡️ PCI DSS</Text>
          </View>
          <View style={styles.securityBadge}>
            <Text style={styles.securityText}>✓ Verified</Text>
          </View>
        </View>

        <GradientButton
          title={loading ? 'Processing...' : 'Pay via Razorpay'}
          onPress={handlePay}
          loading={loading}
          disabled={loading}
          style={styles.payButton}
        />

        <Text style={styles.disclaimer}>
          Payment is processed securely via Razorpay. We do not store your card details.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.bgBase },
  content: { padding: 16, flex: 1 },
  title: { ...theme.typography.h1 },
  subtitle: { color: theme.colors.text2, fontSize: 14, marginTop: 4, marginBottom: 28 },

  planCard: {
    alignItems: 'center',
    paddingVertical: 32,
    marginBottom: 24,
  },
  planIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  planName: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.text1,
    marginBottom: 12,
  },
  planPrice: {
    fontSize: 42,
    fontWeight: '900',
    color: theme.colors.brand,
    letterSpacing: -2,
  },
  planLabel: {
    ...theme.typography.statLabel,
    marginTop: 6,
  },

  securityRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 28,
  },
  securityBadge: {
    backgroundColor: theme.colors.bgSurface,
    borderWidth: 1,
    borderColor: theme.colors.bgBorder,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  securityText: {
    color: theme.colors.text3,
    fontSize: 11,
    fontWeight: '600',
  },

  payButton: { marginBottom: 16 },

  disclaimer: {
    color: theme.colors.text3,
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
});
