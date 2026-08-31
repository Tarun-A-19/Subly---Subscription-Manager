import React, { useContext, useState } from 'react';
import { View, Text, StyleSheet, Pressable, TextInput, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AuthContext } from '../store/AuthContext';
import { theme } from '../utils/theme';
import * as SecureStore from 'expo-secure-store';
import * as Haptics from 'expo-haptics';
import GlassCard from '../components/GlassCard';
import GradientButton from '../components/GradientButton';

export default function SettingsScreen({ navigation }) {
  const { logout, user } = useContext(AuthContext);
  const [apiUrl, setApiUrl] = useState('http://192.168.1.4:8000');
  const [currency, setCurrency] = useState('INR');

  const currencies = ['INR', 'USD', 'EUR'];

  const handleClearCache = async () => {
    try {
      await SecureStore.deleteItemAsync('subly_cache');
      Alert.alert('Cache Cleared', 'Local application cache has been cleared successfully.');
    } catch (err) {
      Alert.alert('Error', 'Failed to clear cache.');
    }
  };

  const handleDisconnectGmail = () => {
    Alert.alert('Disconnect Gmail', 'Are you sure you want to revoke Gmail access?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Disconnect', style: 'destructive', onPress: () => Alert.alert('Disconnected', 'Gmail access revoked.') }
    ]);
  };

  const navItem = (label, icon, dest) => (
    <Pressable
      style={({ pressed }) => [styles.navRow, { opacity: pressed ? 0.7 : 1 }]}
      onPress={() => { Haptics.selectionAsync(); navigation.navigate(dest); }}
    >
      <View style={styles.navIconCircle}>
        <Text style={{ fontSize: 18 }}>{icon}</Text>
      </View>
      <Text style={styles.navLabel}>{label}</Text>
      <Text style={styles.chevron}>›</Text>
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.headerTitle}>Settings</Text>

        {/* Profile Card */}
        <GlassCard variant="glow" style={styles.profileCard}>
          <View style={styles.profileRow}>
            <View style={styles.avatarLarge}>
              <Text style={styles.avatarText}>{user?.email ? user.email.charAt(0).toUpperCase() : 'U'}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.userEmail}>{user?.email || 'user@example.com'}</Text>
              <View style={styles.planBadge}>
                <Text style={styles.planBadgeText}>FREE PLAN</Text>
              </View>
            </View>
          </View>
        </GlassCard>

        {/* Quick Navigation */}
        <Text style={styles.sectionTitle}>App Sections</Text>
        <GlassCard>
          {navItem('Usage & Tracking', '📱', 'Usage')}
          {navItem('Analytics', '📊', 'Analytics')}
          {navItem('Auto-Detected Apps', '🎯', 'Detected')}
          {navItem('Plan Optimizer', '✨', 'PlanOptimizer')}
        </GlassCard>

        {/* Preferences */}
        <Text style={styles.sectionTitle}>Preferences</Text>
        <GlassCard>
          <Text style={styles.settingLabel}>Preferred Currency</Text>
          <View style={styles.currencyRow}>
            {currencies.map(curr => (
              <Pressable
                key={curr}
                style={({ pressed }) => [
                  styles.currencyBtn,
                  currency === curr && styles.currencyBtnActive,
                  { opacity: pressed ? 0.8 : 1 }
                ]}
                onPress={() => setCurrency(curr)}
              >
                <Text style={[styles.currencyText, currency === curr && styles.currencyTextActive]}>{curr}</Text>
              </Pressable>
            ))}
          </View>
        </GlassCard>

        {/* Developer / Network */}
        <Text style={styles.sectionTitle}>Network Configuration</Text>
        <GlassCard>
          <Text style={styles.settingLabel}>Backend API URL</Text>
          <TextInput
            style={styles.input}
            value={apiUrl}
            onChangeText={setApiUrl}
            placeholder="http://192.168.x.x:8000"
            placeholderTextColor={theme.colors.text3}
          />
          <Text style={styles.helperText}>Update this if your local IP changes.</Text>
        </GlassCard>

        {/* Account & Data */}
        <Text style={styles.sectionTitle}>Account & Data</Text>
        <GlassCard>
          <Pressable style={({ pressed }) => [styles.actionRow, { opacity: pressed ? 0.7 : 1 }]} onPress={handleDisconnectGmail}>
            <View style={styles.actionIcon}>
              <Text style={{ fontSize: 16 }}>✉️</Text>
            </View>
            <Text style={styles.actionText}>Disconnect Gmail</Text>
          </Pressable>
          <View style={styles.divider} />
          <Pressable style={({ pressed }) => [styles.actionRow, { opacity: pressed ? 0.7 : 1 }]} onPress={handleClearCache}>
            <View style={styles.actionIcon}>
              <Text style={{ fontSize: 16 }}>🗑️</Text>
            </View>
            <Text style={styles.actionText}>Clear Local Cache</Text>
          </Pressable>
          <View style={styles.divider} />
          <Pressable style={({ pressed }) => [styles.actionRow, { opacity: pressed ? 0.7 : 1 }]} onPress={logout}>
            <View style={[styles.actionIcon, { backgroundColor: 'rgba(239,68,68,0.1)' }]}>
              <Text style={{ fontSize: 16 }}>🚪</Text>
            </View>
            <Text style={[styles.actionText, { color: theme.colors.red }]}>Log Out</Text>
          </Pressable>
        </GlassCard>

        {/* App version */}
        <Text style={styles.versionText}>Subly v1.0.0 · Built with ♥</Text>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.bgBase },
  scrollContent: { padding: 16, paddingBottom: 40 },
  headerTitle: { ...theme.typography.h1, marginBottom: 24 },

  // Profile card
  profileCard: { marginBottom: 28 },
  profileRow: { flexDirection: 'row', alignItems: 'center' },
  avatarLarge: {
    width: 60,
    height: 60,
    borderRadius: 20,
    backgroundColor: theme.colors.bgRaised,
    borderWidth: 2,
    borderColor: theme.colors.brand,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  avatarText: { color: theme.colors.brand, fontSize: 26, fontWeight: '800' },
  userEmail: { color: theme.colors.text1, fontSize: 16, fontWeight: '700', marginBottom: 6 },
  planBadge: {
    alignSelf: 'flex-start',
    backgroundColor: theme.colors.brandMuted,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  planBadgeText: { color: theme.colors.brand, fontSize: 10, fontWeight: '800', letterSpacing: 1 },

  sectionTitle: { ...theme.typography.h3, marginBottom: 12, marginTop: 4 },

  // Nav rows
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.bgBorder,
  },
  navIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: theme.colors.bgRaised,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  navLabel: { flex: 1, color: theme.colors.text1, fontSize: 15, fontWeight: '600' },
  chevron: { color: theme.colors.text3, fontSize: 22 },

  // Currency selector
  settingLabel: { color: theme.colors.text2, fontSize: 13, fontWeight: '600', marginBottom: 10 },
  currencyRow: { flexDirection: 'row', gap: 8 },
  currencyBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: theme.colors.bgBorder,
    backgroundColor: theme.colors.bgRaised,
    borderRadius: 14,
  },
  currencyBtnActive: {
    backgroundColor: theme.colors.brandMuted,
    borderColor: theme.colors.brand,
  },
  currencyText: { color: theme.colors.text2, fontWeight: '700' },
  currencyTextActive: { color: theme.colors.brand },

  input: { ...theme.components.inputBase },
  helperText: { color: theme.colors.text3, fontSize: 12, marginTop: 8 },

  // Account actions
  actionRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14 },
  actionIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: theme.colors.bgRaised,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  actionText: { color: theme.colors.text1, fontSize: 15, fontWeight: '600' },
  divider: { height: 1, backgroundColor: theme.colors.bgBorder },

  versionText: {
    color: theme.colors.text3,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 24,
  },
});
