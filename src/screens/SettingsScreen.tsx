import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { ThemeColors } from '../constants/colors';

function createStyles(c: ThemeColors) {
  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: c.background,
    },
    header: {
      backgroundColor: c.primary,
      paddingTop: 28,
      paddingBottom: 24,
      paddingHorizontal: 24,
    },
    headerTitle: {
      fontSize: 24,
      fontWeight: '700',
      color: c.white,
    },
    headerSubtitle: {
      fontSize: 13,
      color: 'rgba(255,255,255,0.8)',
      marginTop: 4,
    },
    sectionLabel: {
      fontSize: 11,
      fontWeight: '700',
      color: c.textSecondary,
      textTransform: 'uppercase',
      letterSpacing: 0.8,
      marginHorizontal: 16,
      marginTop: 24,
      marginBottom: 8,
    },
    card: {
      backgroundColor: c.cardBackground,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: c.cardBorder,
      marginHorizontal: 16,
      overflow: 'hidden',
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 14,
    },
    rowDivider: {
      borderBottomWidth: 1,
      borderBottomColor: c.cardBorder,
    },
    rowLeft: {
      flex: 1,
      marginRight: 12,
    },
    rowTitle: {
      fontSize: 15,
      fontWeight: '500',
      color: c.textPrimary,
    },
    rowSubtitle: {
      fontSize: 12,
      color: c.textSecondary,
      marginTop: 2,
    },
    rowValue: {
      fontSize: 14,
      color: c.textSecondary,
    },
    statusTag: {
      backgroundColor: c.accentTagBackground,
      borderRadius: 20,
      paddingHorizontal: 10,
      paddingVertical: 3,
    },
    statusTagText: {
      fontSize: 11,
      fontWeight: '600',
      color: c.accentTagText,
    },
    signOutButton: {
      marginHorizontal: 16,
      marginTop: 12,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: c.errorText,
      paddingVertical: 13,
      alignItems: 'center',
    },
    signOutText: {
      fontSize: 15,
      fontWeight: '600',
      color: c.errorText,
    },
    versionText: {
      fontSize: 12,
      color: c.textSecondary,
      textAlign: 'center',
      marginTop: 32,
      marginBottom: 16,
    },
  });
}

export default function SettingsScreen(): React.ReactElement {
  const { colors, isDark, toggle } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Settings</Text>
          <Text style={styles.headerSubtitle}>OIM Mobile App</Text>
        </View>

        {/* Appearance */}
        <Text style={styles.sectionLabel}>Appearance</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <Text style={styles.rowTitle}>Night Mode</Text>
              <Text style={styles.rowSubtitle}>Switch to dark theme</Text>
            </View>
            <Switch
              value={isDark}
              onValueChange={toggle}
              trackColor={{ false: colors.switchTrackOff, true: colors.primary }}
              thumbColor={colors.white}
              ios_backgroundColor={colors.switchTrackOff}
            />
          </View>
        </View>

        {/* OIM Connection */}
        <Text style={styles.sectionLabel}>OIM Connection</Text>
        <View style={styles.card}>
          <View style={[styles.row, styles.rowDivider]}>
            <Text style={styles.rowTitle}>Server</Text>
            <Text style={styles.rowValue}>your-oim-server</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowTitle}>Status</Text>
            <View style={styles.statusTag}>
              <Text style={styles.statusTagText}>Not connected</Text>
            </View>
          </View>
        </View>

        {/* Account */}
        <Text style={styles.sectionLabel}>Account</Text>
        <View style={styles.card}>
          <View style={[styles.row, styles.rowDivider]}>
            <Text style={styles.rowTitle}>Signed in as</Text>
            <Text style={styles.rowValue}>DOMAIN\amorgan</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowTitle}>Session</Text>
            <Text style={styles.rowValue}>Mock (no auth)</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.signOutButton} onPress={() => {}}>
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>

        <Text style={styles.versionText}>OIM Mobile v1.0.0 · SDK 54</Text>
      </ScrollView>
    </SafeAreaView>
  );
}
