export interface Attestation {
  id: string;
  targetUserUID: string;
  targetUserFullName: string;
  accessName: string;
  managerUID: string;
  status: 'Ausstehend' | 'Bestätigt' | 'Entzogen';
  dueDate: string;
  createdAt: string;
}
