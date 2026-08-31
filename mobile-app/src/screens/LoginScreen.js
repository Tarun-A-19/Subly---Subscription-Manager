import React, { useState, useContext } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import api from '../api/client';
import { AuthContext } from '../store/AuthContext';
import { theme } from '../utils/theme';
import GradientButton from '../components/GradientButton';

export default function LoginScreen() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useContext(AuthContext);

  const handleLogin = async () => {
    if (!username || !password) {
      Alert.alert('Error', 'Please enter both username and password.');
      return;
    }

    setLoading(true);
    try {
      // The backend expects application/x-www-form-urlencoded for OAuth2 password flow
      const formData = new URLSearchParams();
      formData.append('username', username);
      formData.append('password', password);

      const response = await api.post('/api/v1/auth/login', formData.toString(), {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      });

      if (response.data && response.data.access_token) {
        // Pass token back to App.js to store and update state
        const token = response.data.access_token;
        await login(token);
      }
    } catch (err) {
      console.error('Login error:', err.response?.data || err.message);
      Alert.alert('Login Failed', err.response?.data?.detail || 'Invalid credentials or server error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[theme.colors.bgBase, '#0F1629', theme.colors.bgBase]}
        style={StyleSheet.absoluteFill}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.inner}
      >
        {/* Brand Logo */}
        <View style={styles.logoContainer}>
          <LinearGradient
            colors={['#FF6B6B', '#A78BFA', '#14B8A6']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.logoMark}
          >
            <Text style={styles.logoLetter}>S</Text>
          </LinearGradient>
          <Text style={styles.logoText}>subly</Text>
          <Text style={styles.logoTagline}>Track · Optimize · Save</Text>
        </View>

        {/* Input Fields */}
        <View style={styles.inputContainer}>
          <View style={styles.inputWrapper}>
            <Text style={styles.inputLabel}>EMAIL</Text>
            <TextInput
              style={styles.input}
              placeholder="you@example.com"
              placeholderTextColor={theme.colors.text3}
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
              keyboardType="email-address"
            />
          </View>

          <View style={styles.inputWrapper}>
            <Text style={styles.inputLabel}>PASSWORD</Text>
            <TextInput
              style={styles.input}
              placeholder="••••••••"
              placeholderTextColor={theme.colors.text3}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>
        </View>

        {/* Login Button */}
        <GradientButton
          title="Log In"
          onPress={handleLogin}
          loading={loading}
          disabled={loading}
          style={styles.loginButton}
        />

        <Text style={styles.footerText}>
          Subscription tracking powered by AI
        </Text>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.bgBase,
  },
  inner: {
    flex: 1,
    justifyContent: 'center',
    padding: 28,
  },

  // Logo
  logoContainer: {
    alignItems: 'center',
    marginBottom: 48,
  },
  logoMark: {
    width: 72,
    height: 72,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  logoLetter: {
    fontSize: 36,
    fontWeight: '900',
    color: '#fff',
  },
  logoText: {
    fontSize: 34,
    fontWeight: '900',
    color: theme.colors.text1,
    letterSpacing: -1.5,
  },
  logoTagline: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.text3,
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginTop: 6,
  },

  // Inputs
  inputContainer: {
    marginBottom: 28,
  },
  inputWrapper: {
    marginBottom: 18,
  },
  inputLabel: {
    ...theme.typography.statLabel,
    marginBottom: 8,
    marginLeft: 4,
  },
  input: {
    ...theme.components.inputBase,
  },

  // Button
  loginButton: {
    marginBottom: 20,
  },

  footerText: {
    color: theme.colors.text3,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 12,
  },
});
