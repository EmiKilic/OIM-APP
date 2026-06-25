import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { ThemeColors } from '../constants/colors';
import { getOrdersByUser, getOrdersForManager } from '../api/shopService';
import { getAttestationsForManager } from '../api/attestationService';
import { Order } from '../types/shop';
import { RootTabParamList } from '../../App';

type Nav = BottomTabNavigationProp<RootTabParamList>;
type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Guten Morgen';
  if (h < 18) return 'Guten Tag';
  return 'Guten Abend';
}

function formatDate(): string {
  return new Date().toLocaleDateString('de-DE', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });
}

function createStyles(c: ThemeColors) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: c.background },
    scroll: { flex: 1 },
    scrollContent: { paddingBottom: 32 },
    header: {
      backgroundColor: c.primary,
      paddingTop: 28, paddingBottom: 28, paddingHorizontal: 20,
    },
    greeting: { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginBottom: 4 },
    userName: { fontSize: 26, fontWeight: '800', color: '#fff', marginBottom: 4 },
    dateText: { fontSize: 13, color: 'rgba(255,255,255,0.75)' },
    sectionTitle: {
      fontSize: 11, fontWeight: '700', color: c.textSecondary,
      textTransform: 'uppercase', letterSpacing: 0.8,
      marginHorizontal: 16, marginTop: 24, marginBottom: 12,
    },
    summaryRow: { flexDirection: 'row', marginHorizontal: 16, gap: 10 },
    summaryCard: {
      flex: 1, backgroundColor: c.cardBackground,
      borderRadius: 14, borderWidth: 1, borderColor: c.cardBorder,
      padding: 14, alignItems: 'flex-start',
    },
    summaryIconBox: {
      width: 36, height: 36, borderRadius: 10,
      justifyContent: 'center', alignItems: 'center', marginBottom: 10,
    },
    summaryCount: { fontSize: 28, fontWeight: '800', marginBottom: 2 },
    summaryLabel: { fontSize: 11, color: c.textSecondary, fontWeight: '500' },
    quickRow: { flexDirection: 'row', marginHorizontal: 16, gap: 10 },
    quickCard: {
      flex: 1, backgroundColor: c.cardBackground,
      borderRadius: 14, borderWidth: 1, borderColor: c.cardBorder,
      padding: 16, flexDirection: 'row', alignItems: 'center', gap: 10,
    },
    quickLabel: { fontSize: 14, fontWeight: '600', color: c.textPrimary },
    statusCard: {
      backgroundColor: c.cardBackground, borderRadius: 14,
      borderWidth: 1, borderColor: c.cardBorder,
      marginHorizontal: 16, overflow: 'hidden',
    },
    statusRow: {
      flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
      paddingHorizontal: 16, paddingVertical: 13,
      borderBottomWidth: 1, borderBottomColor: c.cardBorder,
    },
    statusRowLast: {
      flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
      paddingHorizontal: 16, paddingVertical: 13,
    },
    statusLabel: { fontSize: 14, color: c.textPrimary },
    statusBadge: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
    statusBadgeText: { fontSize: 12, fontWeight: '700' },
    managerBadge: {
      flexDirection: 'row', alignItems: 'center',
      backgroundColor: c.accentTagBackground,
      borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5,
      alignSelf: 'flex-start', marginHorizontal: 16, marginTop: 20, gap: 6,
    },
    managerBadgeText: { fontSize: 12, fontWeight: '600', color: c.accentTagText },
    accessCard: {
      backgroundColor: c.cardBackground, borderRadius: 14,
      borderWidth: 1, borderColor: c.cardBorder, marginHorizontal: 16,
    },
    accessRow: {
      flexDirection: 'row', alignItems: 'center',
      paddingHorizontal: 16, paddingVertical: 13,
      borderBottomWidth: 1, borderBottomColor: c.cardBorder, gap: 12,
    },
    accessRowLast: {
      flexDirection: 'row', alignItems: 'center',
      paddingHorizontal: 16, paddingVertical: 13, gap: 12,
    },
    accessDot: { width: 8, height: 8, borderRadius: 4 },
    accessName: { flex: 1, fontSize: 14, color: c.textPrimary },
    accessStatus: { fontSize: 12, fontWeight: '600' },
  });
}

export default function DashboardScreen(): React.ReactElement {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { currentUser } = useAuth();
  const navigation = useNavigation<Nav>();
  const isFocused = useIsFocused();

  const [loading, setLoading] = useState(true);
  const [myOrders, setMyOrders] = useState<Order[]>([]);
  const [toApprove, setToApprove] = useState(0);
  const [toAttest, setToAttest] = useState(0);

  const loadData = useCallback(() => {
    if (!currentUser) return;
    const uid = currentUser.CentralAccount;
    Promise.all([
      getOrdersByUser(uid),
      getOrdersForManager(uid),
      getAttestationsForManager(uid),
    ]).then(([mine, forManager, attestations]) => {
      setMyOrders(mine);
      setToApprove(forManager.filter(o => o.status === 'Ausstehend').length);
      setToAttest(attestations.filter(a => a.status === 'Ausstehend').length);
    }).finally(() => setLoading(false));
  }, [currentUser]);

  useEffect(() => {
    if (isFocused) loadData();
  }, [isFocused, loadData]);

  const approvedOrders = myOrders.filter(o => o.status === 'Genehmigt');
  const pendingOrders = myOrders.filter(o => o.status === 'Ausstehend');
  const isManager = toApprove > 0 || toAttest > 0;

  type SummaryItem = { label: string; count: number; icon: IoniconsName; color: string };

  const summaryItems: SummaryItem[] = [
    ...(toApprove > 0 ? [{ label: 'Genehmigungen', count: toApprove, icon: 'checkmark-circle-outline' as IoniconsName, color: '#f59e0b' }] : []),
    ...(toAttest > 0 ? [{ label: 'Attestierungen', count: toAttest, icon: 'shield-checkmark-outline' as IoniconsName, color: '#ef4444' }] : []),
    { label: 'Offene Anfragen', count: pendingOrders.length, icon: 'time-outline' as IoniconsName, color: colors.primary },
  ];

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.greeting}>{getGreeting()},</Text>
          <Text style={styles.userName}>{currentUser?.FirstName} {currentUser?.LastName}</Text>
          <Text style={styles.dateText}>{formatDate()}</Text>
        </View>

        {isManager && (
          <View style={styles.managerBadge}>
            <Ionicons name="people-outline" size={14} color={colors.accentTagText} />
            <Text style={styles.managerBadgeText}>Teamleiter · {currentUser?.Department}</Text>
          </View>
        )}

        <Text style={styles.sectionTitle}>Übersicht</Text>
        <View style={styles.summaryRow}>
          {summaryItems.map(item => (
            <View key={item.label} style={styles.summaryCard}>
              <View style={[styles.summaryIconBox, { backgroundColor: `${item.color}18` }]}>
                <Ionicons name={item.icon} size={20} color={item.color} />
              </View>
              <Text style={[styles.summaryCount, { color: item.count > 0 ? item.color : colors.textSecondary }]}>
                {item.count}
              </Text>
              <Text style={styles.summaryLabel}>{item.label}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Schnellzugriff</Text>
        <View style={styles.quickRow}>
          <TouchableOpacity style={styles.quickCard} onPress={() => navigation.navigate('Shop')}>
            <Ionicons name="cart-outline" size={22} color={colors.primary} />
            <Text style={styles.quickLabel}>IT-Shop</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.quickCard} onPress={() => navigation.navigate('Aufgaben')}>
            <Ionicons name="checkmark-circle-outline" size={22} color={colors.primary} />
            <Text style={styles.quickLabel}>Aufgaben</Text>
          </TouchableOpacity>
        </View>

        {(approvedOrders.length > 0 || pendingOrders.length > 0) && (
          <>
            <Text style={styles.sectionTitle}>Meine Zugänge</Text>
            <View style={styles.accessCard}>
              {[...approvedOrders, ...pendingOrders].map((order, idx, arr) => {
                const isLast = idx === arr.length - 1;
                const isApproved = order.status === 'Genehmigt';
                const dotColor = isApproved ? '#10b981' : '#f59e0b';
                const statusLabel = isApproved ? 'Aktiv' : 'Ausstehend';
                return (
                  <View key={order.id} style={isLast ? styles.accessRowLast : styles.accessRow}>
                    <View style={[styles.accessDot, { backgroundColor: dotColor }]} />
                    <Text style={styles.accessName}>{order.productName}</Text>
                    <Text style={[styles.accessStatus, { color: dotColor }]}>{statusLabel}</Text>
                  </View>
                );
              })}
            </View>
          </>
        )}

        <Text style={styles.sectionTitle}>Systemstatus</Text>
        <View style={styles.statusCard}>
          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>Firebase Datenbank</Text>
            <View style={[styles.statusBadge, { backgroundColor: '#10b98118' }]}>
              <Text style={[styles.statusBadgeText, { color: '#10b981' }]}>Verbunden</Text>
            </View>
          </View>
          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>OIM Server</Text>
            <View style={[styles.statusBadge, { backgroundColor: '#f59e0b18' }]}>
              <Text style={[styles.statusBadgeText, { color: '#f59e0b' }]}>Offline</Text>
            </View>
          </View>
          <View style={styles.statusRowLast}>
            <Text style={styles.statusLabel}>Angemeldet als</Text>
            <Text style={{ fontSize: 13, color: colors.textSecondary }}>{currentUser?.CentralAccount}</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
