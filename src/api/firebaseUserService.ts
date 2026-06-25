import { ref, get, set, update } from 'firebase/database';
import { db } from '../config/firebase';
import { OIMPerson } from '../types/user';

export async function getUserByEmail(email: string): Promise<OIMPerson | null> {
  const snapshot = await get(ref(db, 'persons'));
  if (!snapshot.exists()) return null;
  const persons = snapshot.val() as Record<string, Omit<OIMPerson, 'UID_Person'>>;
  const entry = Object.entries(persons).find(
    ([, p]) => p.DefaultEmailAddress.toLowerCase() === email.toLowerCase()
  );
  if (!entry) return null;
  return { UID_Person: entry[0], ...entry[1] };
}

export async function getUserByCredentials(
  username: string,
  password: string
): Promise<OIMPerson | null> {
  const snapshot = await get(ref(db, 'persons'));
  if (!snapshot.exists()) return null;
  const persons = snapshot.val() as Record<string, Omit<OIMPerson, 'UID_Person'>>;
  const entry = Object.entries(persons).find(
    ([, p]) =>
      p.CentralAccount.toLowerCase() === username.toLowerCase() &&
      p.Password === password
  );
  if (!entry) return null;
  return { UID_Person: entry[0], ...entry[1] };
}

const COLLECTION = 'persons';

export async function getFirebaseUser(uid: string): Promise<OIMPerson> {
  const snapshot = await get(ref(db, `${COLLECTION}/${uid}`));
  if (!snapshot.exists()) {
    throw new Error(`Person mit UID ${uid} nicht gefunden`);
  }
  return { UID_Person: uid, ...snapshot.val() } as OIMPerson;
}

export async function createFirebaseUser(person: OIMPerson): Promise<void> {
  const { UID_Person, ...fields } = person;
  await set(ref(db, `${COLLECTION}/${UID_Person}`), fields);
}

export async function updateFirebaseUser(uid: string, data: Partial<OIMPerson>): Promise<void> {
  const { UID_Person, ...fields } = data;
  await update(ref(db, `${COLLECTION}/${uid}`), fields as Record<string, unknown>);
}

export async function getTeamMembers(managerUID: string): Promise<OIMPerson[]> {
  const snapshot = await get(ref(db, COLLECTION));
  if (!snapshot.exists()) return [];
  const raw = snapshot.val() as Record<string, Omit<OIMPerson, 'UID_Person'>>;
  return Object.entries(raw)
    .filter(([, p]) => p.Manager === managerUID)
    .map(([uid, p]) => ({ UID_Person: uid, ...p }));
}
