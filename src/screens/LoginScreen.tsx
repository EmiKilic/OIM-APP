import React, { useState, useMemo, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { ThemeColors } from '../constants/colors';
import { getUserByCredentials } from '../api/firebaseUserService';

function createStyles(c: ThemeColors) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: c.background },
    container: {
      flex: 1,
      justifyContent: 'center',
      paddingHorizontal: 28,
    },
    logoWrapper: {
      alignItems: 'center',
      marginBottom: 40,
    },
    logoBox: {
      width: 72,
      height: 72,
      borderRadius: 18,
      backgroundColor: c.primary,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 14,
    },
    appName: {
      fontSize: 24,
      fontWeight: '800',
      color: c.textPrimary,
      marginBottom: 4,
    },
    appSub: {
      fontSize: 13,
      color: c.textSecondary,
      textAlign: 'center',
    },
    card: {
      backgroundColor: c.cardBackground,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: c.cardBorder,
      padding: 24,
    },
    cardTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: c.textPrimary,
      marginBottom: 20,
    },
    label: {
      fontSize: 12,
      fontWeight: '600',
      color: c.textSecondary,
      marginBottom: 6,
      marginTop: 14,
    },
    input: {
      borderWidth: 1,
      borderColor: c.inputBorderDefault,
      borderRadius: 10,
      paddingHorizontal: 14,
      paddingVertical: 12,
      fontSize: 15,
      color: c.textPrimary,
      backgroundColor: c.background,
    },
    inputFocused: { borderColor: c.inputBorderFocused },
    button: {
      backgroundColor: c.primary,
      borderRadius: 10,
      paddingVertical: 15,
      alignItems: 'center',
      marginTop: 24,
    },
    buttonDisabled: { opacity: 0.6 },
    buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
    error: {
      color: c.errorText,
      fontSize: 13,
      textAlign: 'center',
      marginTop: 14,
    },
    hint: {
      fontSize: 11,
      color: c.textSecondary,
      textAlign: 'center',
      marginTop: 20,
    },
  });
}

export default function LoginScreen(): React.ReactElement {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { login } = useAuth();
  const passwordRef = useRef<TextInput>(null);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) {
      setError('Bitte Benutzername und Passwort eingeben.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const user = await getUserByCredentials(username.trim(), password);
      if (!user) {
        setError('Ungültiger Benutzername oder Passwort.');
        return;
      }
      login(user);
    } catch {
      setError('Verbindungsfehler. Bitte erneut versuchen.');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = (field: string) => [
    styles.input,
    focusedField === field && styles.inputFocused,
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.logoWrapper}>
          <View style={styles.logoBox}>
            <Ionicons name="shield-checkmark" size={34} color="#fff" />
          </View>
          <Text style={styles.appName}>QuickIAM Access</Text>
          <Text style={styles.appSub}>One Identity Manager · ITentity GmbH</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Anmelden</Text>

          <Text style={styles.label}>BENUTZERNAME</Text>
          <TextInput
            style={inputStyle('username')}
            value={username}
            onChangeText={setUsername}
            onFocus={() => setFocusedField('username')}
            onBlur={() => setFocusedField(null)}
            placeholder="z.B. ekilic"
            placeholderTextColor={colors.textSecondary}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="next"
            onSubmitEditing={() => passwordRef.current?.focus()}
          />

          <Text style={styles.label}>PASSWORT</Text>
          <TextInput
            ref={passwordRef}
            style={inputStyle('password')}
            value={password}
            onChangeText={setPassword}
            onFocus={() => setFocusedField('password')}
            onBlur={() => setFocusedField(null)}
            placeholder="••••••••••"
            placeholderTextColor={colors.textSecondary}
            secureTextEntry
            returnKeyType="go"
            onSubmitEditing={handleLogin}
          />

          {error && <Text style={styles.error}>{error}</Text>}

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.buttonText}>Anmelden</Text>
            }
          </TouchableOpacity>
        </View>

        <Text style={styles.hint}>Passwort vergessen? IT-Support kontaktieren.</Text>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
