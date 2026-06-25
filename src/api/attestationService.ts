import { ref, get, update } from 'firebase/database';
import { db } from '../config/firebase';
import { Attestation } from '../types/attestation';

export async function getAttestationsForManager(managerUID: string): Promise<Attestation[]> {
  const snapshot = await get(ref(db, 'attestations'));
  if (!snapshot.exists()) return [];
  const raw = snapshot.val() as Record<string, Omit<Attestation, 'id'>>;
  return Object.entries(raw)
    .map(([id, a]) => ({ id, ...a }))
    .filter(a => a.managerUID === managerUID)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}

export async function updateAttestationStatus(
  id: string,
  status: Attestation['status']
): Promise<void> {
  await update(ref(db, `attestations/${id}`), { status });
}
