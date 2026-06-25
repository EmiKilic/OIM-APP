import { ref, get, push, set, update } from 'firebase/database';
import { db } from '../config/firebase';
import { ShopProduct, Order } from '../types/shop';

export async function getProducts(): Promise<ShopProduct[]> {
  const snapshot = await get(ref(db, 'products'));
  if (!snapshot.exists()) return [];
  const raw = snapshot.val() as Record<string, Omit<ShopProduct, 'id'>>;
  return Object.entries(raw).map(([id, p]) => ({ id, ...p }));
}

export async function createOrder(order: Omit<Order, 'id'>): Promise<void> {
  const newRef = push(ref(db, 'orders'));
  await set(newRef, order);
}

export async function getOrdersByUser(userUID: string): Promise<Order[]> {
  const snapshot = await get(ref(db, 'orders'));
  if (!snapshot.exists()) return [];
  const raw = snapshot.val() as Record<string, Omit<Order, 'id'>>;
  return Object.entries(raw)
    .map(([id, o]) => ({ id, ...o }))
    .filter(o => o.userUID === userUID)
    .sort((a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime());
}

export async function getOrdersForManager(managerUID: string): Promise<Order[]> {
  const snapshot = await get(ref(db, 'orders'));
  if (!snapshot.exists()) return [];
  const raw = snapshot.val() as Record<string, Omit<Order, 'id'>>;
  return Object.entries(raw)
    .map(([id, o]) => ({ id, ...o }))
    .filter(o => o.managerUID === managerUID)
    .sort((a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime());
}

export async function updateOrderStatus(
  orderId: string,
  status: Order['status']
): Promise<void> {
  await update(ref(db, `orders/${orderId}`), { status });
}
