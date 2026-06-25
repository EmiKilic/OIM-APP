import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  ActivityIndicator, TouchableOpacity, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { ThemeColors } from '../constants/colors';
import { Order } from '../types/shop';
import { Attestation } from '../types/attestation';
import { getOrdersByUser, getOrdersForManager, updateOrderStatus } from '../api/shopService';
import { getAttestationsForManager, updateAttestationStatus } from '../api/attestationService';

type OrderStatus = Order['status'];
type AttestStatus = Attestation['status'];
type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];
type TabKey = 'mine' | 'pending' | 'attest';

const ORDER_COLOR: Record<OrderStatus, string> = {
  Ausstehend: '#f59e0b', Genehmigt: '#10b981', Abgelehnt: '#ef4444',
};
const ORDER_ICON: Record<OrderStatus, IoniconsName> = {
  Ausstehend: 'time-outline', Genehmigt: 'checkmark-circle-outline', Abgelehnt: 'close-circle-outline',
};
const ATTEST_COLOR: Record<AttestStatus, string> = {
  Ausstehend: '#ef4444', Bestätigt: '#10b981', Entzogen: '#6b7280',
};

function createStyles(c: ThemeColors) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: c.background },
    header: { backgroundColor: c.primary, paddingTop: 28, paddingBottom: 0, paddingHorizontal: 20 },
    headerTitle: { fontSize: 22, fontWeight: '800', color: '#fff', marginBottom: 4 },
    headerSub: { fontSize: 13, color: 'rgba(255,255,255,0.85)', marginBottom: 16 },
    tabs: { flexDirection: 'row' },
    tab: { flex: 1, paddingVertical: 12, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
    tabActive: { borderBottomColor: '#fff' },
    tabText: { fontSize: 12, fontWeight: '600', color: 'rgba(255,255,255,0.6)' },
    tabTextActive: { color: '#fff' },
    scroll: { flex: 1 },
    scrollContent: { paddingBottom: 32, paddingTop: 16 },
    sectionTitle: {
      fontSize: 11, fontWeight: '700', color: c.textSecondary,
      textTransform: 'uppercase', letterSpacing: 0.8,
      marginHorizontal: 16, marginBottom: 12,
    },
    card: {
      backgroundColor: c.cardBackground, borderRadius: 14,
      borderWidth: 1, borderColor: c.cardBorder,
      marginHorizontal: 16, marginBottom: 10, padding: 16,
    },
    cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 },
    productName: { fontSize: 15, fontWeight: '700', color: c.textPrimary, flex: 1, marginRight: 8 },
    statusBadge: { flexDirection: 'row', alignItems: 'center', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
    statusText: { fontSize: 12, fontWeight: '700', marginLeft: 4 },
    metaText: { fontSize: 13, color: c.textSecondary, marginBottom: 2 },
    dateText: { fontSize: 12, color: c.textSecondary, marginBottom: 12 },
    dueDateUrgent: { fontSize: 12, color: '#ef4444', fontWeight: '600', marginBottom: 12 },
    actionRow: { flexDirection: 'row', gap: 10 },
    confirmBtn: { flex: 1, backgroundColor: '#10b981', borderRadius: 8, paddingVertical: 10, alignItems: 'center' },
    revokeBtn: { flex: 1, backgroundColor: c.cardBackground, borderWidth: 1, borderColor: '#6b7280', borderRadius: 8, paddingVertical: 10, alignItems: 'center' },
    approveBtn: { flex: 1, backgroundColor: '#10b981', borderRadius: 8, paddingVertical: 10, alignItems: 'center' },
    rejectBtn: { flex: 1, backgroundColor: c.cardBackground, borderWidth: 1, borderColor: '#ef4444', borderRadius: 8, paddingVertical: 10, alignItems: 'center' },
    confirmBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
    revokeBtnText: { color: '#6b7280', fontWeight: '700', fontSize: 13 },
    approveBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
    rejectBtnText: { color: '#ef4444', fontWeight: '700', fontSize: 13 },
    emptyWrapper: { alignItems: 'center', paddingTop: 60, paddingHorizontal: 40 },
    emptyTitle: { fontSize: 16, fontWeight: '700', color: c.textPrimary, marginTop: 16, marginBottom: 8 },
    emptyDesc: { fontSize: 13, color: c.textSecondary, textAlign: 'center', lineHeight: 20 },
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: c.background },
    accessTag: {
      alignSelf: 'flex-start', backgroundColor: c.accentTagBackground,
      borderRadius: 20, paddingHorizontal: 10, paddingVertical: 3, marginBottom: 8,
    },
    accessTagText: { fontSize: 11, fontWeight: '600', color: c.accentTagText },
  });
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}
function formatDue(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
}
function isUrgent(dateStr: string): boolean {
  return (new Date(dateStr).getTime() - Date.now()) < 7 * 24 * 60 * 60 * 1000;
}

export default function ApprovalsScreen(): React.ReactElement {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { currentUser } = useAuth();

  const [activeTab, setActiveTab] = useState<TabKey>('mine');
  const [myOrders, setMyOrders] = useState<Order[]>([]);
  const [pendingOrders, setPendingOrders] = useState<Order[]>([]);
  const [attestations, setAttestations] = useState<Attestation[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const loadData = useCallback(() => {
    if (!currentUser) return;
    setLoading(true);
    Promise.all([
      getOrdersByUser(currentUser.CentralAccount),
      getOrdersForManager(currentUser.CentralAccount),
      getAttestationsForManager(currentUser.CentralAccount),
    ]).then(([mine, forManager, attest]) => {
      setMyOrders(mine);
      setPendingOrders(forManager);
      setAttestations(attest);
    }).finally(() => setLoading(false));
  }, [currentUser]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleOrderDecision = useCallback(async (order: Order, decision: 'Genehmigt' | 'Abgelehnt') => {
    Alert.alert(
      `Bestellung ${decision === 'Genehmigt' ? 'genehmigen' : 'ablehnen'}?`,
      `„${order.productName}" von ${order.fullName}`,
      [
        { text: 'Abbrechen', style: 'cancel' },
        {
          text: decision === 'Genehmigt' ? 'Genehmigen' : 'Ablehnen',
          style: decision === 'Abgelehnt' ? 'destructive' : 'default',
          onPress: async () => {
            setActionLoading(order.id);
            try {
              await updateOrderStatus(order.id, decision);
              setPendingOrders(prev => prev.map(o => o.id === order.id ? { ...o, status: decision } : o));
            } finally { setActionLoading(null); }
          },
        },
      ]
    );
  }, []);

  const handleAttestDecision = useCallback(async (att: Attestation, decision: 'Bestätigt' | 'Entzogen') => {
    Alert.alert(
      decision === 'Bestätigt' ? 'Zugang bestätigen?' : 'Zugang entziehen?',
      `${att.accessName} für ${att.targetUserFullName}`,
      [
        { text: 'Abbrechen', style: 'cancel' },
        {
          text: decision === 'Bestätigt' ? 'Bestätigen' : 'Entziehen',
          style: decision === 'Entzogen' ? 'destructive' : 'default',
          onPress: async () => {
            setActionLoading(att.id);
            try {
              await updateAttestationStatus(att.id, decision);
              setAttestations(prev => prev.map(a => a.id === att.id ? { ...a, status: decision } : a));
            } finally { setActionLoading(null); }
          },
        },
      ]
    );
  }, []);

  if (loading) {
    return <View style={styles.centered}><ActivityIndicator size="large" color={colors.primary} /></View>;
  }

  const hasPending = pendingOrders.length > 0;
  const hasAttestations = attestations.length > 0;
  const pendingOrderCount = pendingOrders.filter(o => o.status === 'Ausstehend').length;
  const pendingAttestCount = attestations.filter(a => a.status === 'Ausstehend').length;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Aufgaben</Text>
        <Text style={styles.headerSub}>Bestellungen und Attestierungen</Text>
        <View style={styles.tabs}>
          <TouchableOpacity style={[styles.tab, activeTab === 'mine' && styles.tabActive]} onPress={() => setActiveTab('mine')}>
            <Text style={[styles.tabText, activeTab === 'mine' && styles.tabTextActive]}>Meine Anfragen</Text>
          </TouchableOpacity>
          {hasPending && (
            <TouchableOpacity style={[styles.tab, activeTab === 'pending' && styles.tabActive]} onPress={() => setActiveTab('pending')}>
              <Text style={[styles.tabText, activeTab === 'pending' && styles.tabTextActive]}>
                Genehmigen {pendingOrderCount > 0 ? `(${pendingOrderCount})` : ''}
              </Text>
            </TouchableOpacity>
          )}
          {hasAttestations && (
            <TouchableOpacity style={[styles.tab, activeTab === 'attest' && styles.tabActive]} onPress={() => setActiveTab('attest')}>
              <Text style={[styles.tabText, activeTab === 'attest' && styles.tabTextActive]}>
                Attestierung {pendingAttestCount > 0 ? `(${pendingAttestCount})` : ''}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {activeTab === 'mine' && (
          myOrders.length === 0 ? (
            <View style={styles.emptyWrapper}>
              <Ionicons name="receipt-outline" size={48} color={colors.textSecondary} />
              <Text style={styles.emptyTitle}>Keine Bestellungen</Text>
              <Text style={styles.emptyDesc}>Gehe zum Shop und stelle deine erste Anfrage.</Text>
            </View>
          ) : (
            <>
              <Text style={styles.sectionTitle}>Meine Bestellungen · {myOrders.length}</Text>
              {myOrders.map(order => {
                const color = ORDER_COLOR[order.status];
                return (
                  <View key={order.id} style={styles.card}>
                    <View style={styles.cardTop}>
                      <Text style={styles.productName}>{order.productName}</Text>
                      <View style={[styles.statusBadge, { backgroundColor: `${color}20` }]}>
                        <Ionicons name={ORDER_ICON[order.status]} size={14} color={color} />
                        <Text style={[styles.statusText, { color }]}>{order.status}</Text>
                      </View>
                    </View>
                    <Text style={styles.dateText}>Beantragt: {formatDate(order.requestedAt)}</Text>
                  </View>
                );
              })}
            </>
          )
        )}

        {activeTab === 'pending' && (
          pendingOrders.length === 0 ? (
            <View style={styles.emptyWrapper}>
              <Ionicons name="checkmark-done-outline" size={48} color={colors.textSecondary} />
              <Text style={styles.emptyTitle}>Keine offenen Anfragen</Text>
              <Text style={styles.emptyDesc}>Alle Bestellungen deines Teams wurden bearbeitet.</Text>
            </View>
          ) : (
            <>
              <Text style={styles.sectionTitle}>Team-Bestellungen · {pendingOrders.length}</Text>
              {pendingOrders.map(order => {
                const color = ORDER_COLOR[order.status];
                const isPending = order.status === 'Ausstehend';
                const isActing = actionLoading === order.id;
                return (
                  <View key={order.id} style={styles.card}>
                    <View style={styles.cardTop}>
                      <Text style={styles.productName}>{order.productName}</Text>
                      <View style={[styles.statusBadge, { backgroundColor: `${color}20` }]}>
                        <Ionicons name={ORDER_ICON[order.status]} size={14} color={color} />
                        <Text style={[styles.statusText, { color }]}>{order.status}</Text>
                      </View>
                    </View>
                    <Text style={styles.metaText}>Von: {order.fullName}</Text>
                    <Text style={styles.dateText}>Beantragt: {formatDate(order.requestedAt)}</Text>
                    {isPending && (
                      <View style={styles.actionRow}>
                        <TouchableOpacity style={styles.approveBtn} onPress={() => handleOrderDecision(order, 'Genehmigt')} disabled={isActing}>
                          {isActing ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.approveBtnText}>Genehmigen</Text>}
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.rejectBtn} onPress={() => handleOrderDecision(order, 'Abgelehnt')} disabled={isActing}>
                          <Text style={styles.rejectBtnText}>Ablehnen</Text>
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                );
              })}
            </>
          )
        )}

        {activeTab === 'attest' && (
          attestations.length === 0 ? (
            <View style={styles.emptyWrapper}>
              <Ionicons name="shield-checkmark-outline" size={48} color={colors.textSecondary} />
              <Text style={styles.emptyTitle}>Keine Attestierungen</Text>
              <Text style={styles.emptyDesc}>Alle Zugänge deines Teams sind attestiert.</Text>
            </View>
          ) : (
            <>
              <Text style={styles.sectionTitle}>Zugänge prüfen · {attestations.length}</Text>
              {attestations.map(att => {
                const color = ATTEST_COLOR[att.status];
                const isPending = att.status === 'Ausstehend';
                const isActing = actionLoading === att.id;
                const urgent = isUrgent(att.dueDate) && isPending;
                return (
                  <View key={att.id} style={styles.card}>
                    <View style={styles.cardTop}>
                      <Text style={styles.productName}>{att.targetUserFullName}</Text>
                      <View style={[styles.statusBadge, { backgroundColor: `${color}20` }]}>
                        <Text style={[styles.statusText, { color }]}>{att.status}</Text>
                      </View>
                    </View>
                    <View style={styles.accessTag}>
                      <Text style={styles.accessTagText}>{att.accessName}</Text>
                    </View>
                    <Text style={urgent ? styles.dueDateUrgent : styles.dateText}>
                      Fällig bis: {formatDue(att.dueDate)}{urgent ? ' · Dringend' : ''}
                    </Text>
                    {isPending && (
                      <View style={styles.actionRow}>
                        <TouchableOpacity style={styles.confirmBtn} onPress={() => handleAttestDecision(att, 'Bestätigt')} disabled={isActing}>
                          {isActing ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.confirmBtnText}>Bestätigen</Text>}
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.revokeBtn} onPress={() => handleAttestDecision(att, 'Entzogen')} disabled={isActing}>
                          <Text style={styles.revokeBtnText}>Entziehen</Text>
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                );
              })}
            </>
          )
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
