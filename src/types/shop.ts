export interface ShopProduct {
  id: string;
  name: string;
  shortDescription: string;
  fullDescription: string;
  category: string;
  icon: string;
  features: string;
}

export interface Order {
  id: string;
  userUID: string;
  userName: string;
  fullName: string;
  productId: string;
  productName: string;
  managerUID: string;
  status: 'Ausstehend' | 'Genehmigt' | 'Abgelehnt';
  requestedAt: string;
}
