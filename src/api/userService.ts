import oimClient from './oimClient';
import { OIMPerson } from '../types/user';

// Fetch a single person record by OIM UID
export async function getCurrentUser(uid: string): Promise<OIMPerson> {
  const response = await oimClient.get<OIMPerson>(`/api/v2/person/${uid}`);
  return response.data;
}

// Update editable fields on a person record
export async function updateUser(uid: string, data: Partial<OIMPerson>): Promise<void> {
  await oimClient.put(`/api/v2/person/${uid}`, data);
}
