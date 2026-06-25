import oimClient from './oimClient';
import { getFirebaseUser, updateFirebaseUser } from './firebaseUserService';
import { OIMPerson } from '../types/user';

// Auf true setzen um Firebase direkt zu nutzen (z.B. wenn OIM-Server offline)
const USE_FIREBASE = true;

export async function getCurrentUser(uid: string): Promise<OIMPerson> {
  if (USE_FIREBASE) {
    return getFirebaseUser(uid);
  }
  const response = await oimClient.get<OIMPerson>(`/api/v2/person/${uid}`);
  return response.data;
}

export async function updateUser(uid: string, data: Partial<OIMPerson>): Promise<void> {
  if (USE_FIREBASE) {
    return updateFirebaseUser(uid, data);
  }
  await oimClient.put(`/api/v2/person/${uid}`, data);
}
