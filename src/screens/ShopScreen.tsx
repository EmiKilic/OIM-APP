import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, ActivityIndicator, Alert, Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useIsFocused } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { ThemeColors } from '../constants/colors';
import { ShopProduct } from '../types/shop';
import { getProducts, createOrder, getOrdersByUser } from '../api/shopService';

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

const CATEGORY_ICON: Record<string, IoniconsName> = {
  'Netzwerk & Sicherheit': 'wifi-outline',
  'Software & Lizenzen':   'desktop-outline',
  'Berechtigungen':        'key-outline',
  'Entwicklung':           'git-branch-outline',
  'Kollaboration':         'document-text-outline',
};

type ProductState = 'available' | 'pending' | 'owned';

function createStyles(c: ThemeColors) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: c.background },
    scroll: { flex: 1 },
    scrollContent: { paddingBottom: 32 },
    header: { backgroundColor: c.primary, paddingTop: 28, paddingBottom: 24, paddingHorizontal: 20 },
    headerTitle: { fontSize: 22, fontWeight: '800', color: '#fff', marginBottom: 4 },
    headerSub: { fontSize: 13, color: 'rgba(255,255,255,0.85)' },
    sectionTitle: {
      fontSize: 11, fontWeight: '700', color: c.textSecondary,
      textTransform: 'uppercase', letterSpacing: 0.8,
      marginHorizontal: 16, marginTop: 20, marginBottom: 12,
    },
    card: {
      backgroundColor: c.cardBackground, borderRadius: 14,
      borderWidth: 1, borderColor: c.cardBorder,
      marginHorizontal: 16, marginBottom: 12, padding: 18,
    },
    cardTop: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10 },
    iconBox: {
      width: 44, height: 44, borderRadius: 12,
      backgroundColor: c.accentTagBackground,
      justifyContent: 'center', alignItems: 'center', marginRight: 12,
    },
    cardMeta: { flex: 1 },
    cardName: { fontSize: 15, fontWeight: '700', color: c.textPrimary, marginBottom: 4 },
    categoryTag: {
      alignSelf: 'flex-start', backgroundColor: c.accentTagBackground,
      borderRadius: 20, paddingHorizontal: 10, paddingVertical: 3,
    },
    categoryText: { fontSize: 11, fontWeight: '600', color: c.accentTagText },
    cardDesc: { fontSize: 13, color: c.textSecondary, lineHeight: 19, marginBottom: 14 },
    featureRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 14 },
    featureTag: {
      backgroundColor: c.background, borderWidth: 1, borderColor: c.cardBorder,
      borderRadius: 20, paddingHorizontal: 10, paddingVertical: 3,
      marginRight: 6, marginBottom: 6,
    },
    featureText: { fontSize: 11, color: c.textSecondary },
    orderButton: {
      backgroundColor: c.primary, borderRadius: 10,
      paddingVertical: 12, alignItems: 'center',
    },
    orderButtonDisabled: { backgroundColor: c.cardBorder },
    orderButtonText: { color: '#fff', fontSize: 14, fontWeight: '700' },
    orderButtonTextDisabled: { color: c.textSecondary, fontSize: 14, fontWeight: '600' },
    stateBadge: {
      flexDirection: 'row', alignItems: 'center',
      borderRadius: 10, paddingVertical: 12,
      justifyContent: 'center', gap: 6,
      borderWidth: 1, borderColor: c.cardBorder,
    },
    stateBadgeText: { fontSize: 14, fontWeight: '600' },
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: c.background },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalCard: {
      backgroundColor: c.cardBackground,
      borderTopLeftRadius: 20, borderTopRightRadius: 20,
      padding: 24, paddingBottom: 40,
    },
    modalTitle: { fontSize: 13, color: c.textSecondary, marginBottom: 6, fontWeight: '600' },
    modalProduct: { fontSize: 20, fontWeight: '800', color: c.textPrimary, marginBottom: 12 },
    modalDesc: { fontSize: 14, color: c.textSecondary, lineHeight: 20, marginBottom: 24 },
    modalButtons: { flexDirection: 'row', gap: 12 },
    cancelBtn: {
      flex: 1, borderWidth: 1, borderColor: c.cardBorder,
      borderRadius: 10, paddingVertical: 13, alignItems: 'center',
    },
    cancelBtnText: { fontSize: 15, color: c.textSecondary, fontWeight: '600' },
    confirmBtn: { flex: 1, backgroundColor: c.primary, borderRadius: 10, paddingVertical: 13, alignItems: 'center' },
    confirmBtnText: { fontSize: 15, color: '#fff', fontWeight: '700' },
  });
}

export default function ShopScreen(): React.ReactElement {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { currentUser } = useAuth();
  const isFocused = useIsFocused();

  const [products, setProducts] = useState<ShopProduct[]>([]);
  const [productStates, setProductStates] = useState<Record<string, ProductState>>({});
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<ShopProduct | null>(null);
  const [ordering, setOrdering] = useState(false);

  const loadData = useCallback(async () => {
    if (!currentUser) return;
    setLoading(true);
    try {
      const [prods, userOrders] = await Promise.all([
        getProducts(),
        getOrdersByUser(currentUser.CentralAccount),
      ]);
      setProducts(prods);

      const stateMap: Record<string, ProductState> = {};
      prods.forEach(p => {
        const order = userOrders.find(o => o.productId === p.id);
        if (!order) stateMap[p.id] = 'available';
        else if (order.status === 'Genehmigt') stateMap[p.id] = 'owned';
        else stateMap[p.id] = 'pending';
      });
      setProductStates(stateMap);
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    if (isFocused) loadData();
  }, [isFocused, loadData]);

  const handleOrder = useCallback(async () => {
    if (!selectedProduct || !currentUser) return;
    setOrdering(true);
    try {
      await createOrder({
        userUID: currentUser.CentralAccount,
        userName: currentUser.CentralAccount,
        fullName: `${currentUser.FirstName} ${currentUser.LastName}`,
        productId: selectedProduct.id,
        productName: selectedProduct.name,
        managerUID: currentUser.Manager ?? '',
        status: 'Ausstehend',
        requestedAt: new Date().toISOString(),
      });
      setProductStates(prev => ({ ...prev, [selectedProduct.id]: 'pending' }));
      setSelectedProduct(null);
      Alert.alert('Bestellung eingereicht', `„${selectedProduct.name}" wurde beantragt und wird geprüft.`);
    } catch {
      Alert.alert('Fehler', 'Bestellung konnte nicht eingereicht werden.');
    } finally {
      setOrdering(false);
    }
  }, [selectedProduct, currentUser]);

  if (loading) {
    return <View style={styles.centered}><ActivityIndicator size="large" color={colors.primary} /></View>;
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>IT-Shop</Text>
          <Text style={styles.headerSub}>Berechtigungen und Ressourcen bestellen</Text>
        </View>

        <Text style={styles.sectionTitle}>Verfügbare Produkte · {products.length}</Text>

        {products.map(product => {
          const state = productStates[product.id] ?? 'available';
          return (
            <View key={product.id} style={styles.card}>
              <View style={styles.cardTop}>
                <View style={styles.iconBox}>
                  <Ionicons
                    name={CATEGORY_ICON[product.category] ?? 'cube-outline'}
                    size={22}
                    color={state === 'owned' ? '#10b981' : colors.accentTagText}
                  />
                </View>
                <View style={styles.cardMeta}>
                  <Text style={styles.cardName}>{product.name}</Text>
                  <View style={styles.categoryTag}>
                    <Text style={styles.categoryText}>{product.category}</Text>
                  </View>
                </View>
              </View>

              <Text style={styles.cardDesc}>{product.shortDescription}</Text>

              <View style={styles.featureRow}>
                {product.features.split(',').map(f => (
                  <View key={f} style={styles.featureTag}>
                    <Text style={styles.featureText}>{f.trim()}</Text>
                  </View>
                ))}
              </View>

              {state === 'available' && (
                <TouchableOpacity style={styles.orderButton} onPress={() => setSelectedProduct(product)}>
                  <Text style={styles.orderButtonText}>Beantragen</Text>
                </TouchableOpacity>
              )}
              {state === 'pending' && (
                <View style={[styles.stateBadge, { borderColor: '#f59e0b30', backgroundColor: '#f59e0b10' }]}>
                  <Ionicons name="time-outline" size={16} color="#f59e0b" />
                  <Text style={[styles.stateBadgeText, { color: '#f59e0b' }]}>Genehmigung ausstehend</Text>
                </View>
              )}
              {state === 'owned' && (
                <View style={[styles.stateBadge, { borderColor: '#10b98130', backgroundColor: '#10b98110' }]}>
                  <Ionicons name="checkmark-circle-outline" size={16} color="#10b981" />
                  <Text style={[styles.stateBadgeText, { color: '#10b981' }]}>Zugang vorhanden</Text>
                </View>
              )}
            </View>
          );
        })}
      </ScrollView>

      <Modal visible={!!selectedProduct} transparent animationType="slide" onRequestClose={() => setSelectedProduct(null)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>ZUGANG BEANTRAGEN</Text>
            <Text style={styles.modalProduct}>{selectedProduct?.name}</Text>
            <Text style={styles.modalDesc}>{selectedProduct?.fullDescription}</Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setSelectedProduct(null)} disabled={ordering}>
                <Text style={styles.cancelBtnText}>Abbrechen</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmBtn} onPress={handleOrder} disabled={ordering}>
                {ordering
                  ? <ActivityIndicator color="#fff" size="small" />
                  : <Text style={styles.confirmBtnText}>Jetzt beantragen</Text>
                }
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
