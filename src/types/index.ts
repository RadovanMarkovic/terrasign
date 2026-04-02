export type UserRole = 'buyer' | 'seller' | 'notary' | 'registry' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

export type CaseStatus =
  | 'draft'
  | 'waiting_buyer'
  | 'waiting_seller'
  | 'ready_for_notary'
  | 'notarized'
  | 'submitted_registry'
  | 'completed'
  | 'rejected';

export const STATUS_LABELS: Record<CaseStatus, string> = {
  draft: 'Draft',
  waiting_buyer: 'Waiting for Buyer',
  waiting_seller: 'Waiting for Seller',
  ready_for_notary: 'Ready for Notary',
  notarized: 'Notarized',
  submitted_registry: 'Submitted to Registry',
  completed: 'Completed',
  rejected: 'Rejected',
};

export const STATUS_COLORS: Record<CaseStatus, string> = {
  draft: 'bg-muted text-muted-foreground',
  waiting_buyer: 'bg-warning/15 text-warning',
  waiting_seller: 'bg-warning/15 text-warning',
  ready_for_notary: 'bg-info/15 text-info',
  notarized: 'bg-accent/15 text-accent-foreground',
  submitted_registry: 'bg-info/15 text-info',
  completed: 'bg-success/15 text-success',
  rejected: 'bg-destructive/15 text-destructive',
};

export interface Property {
  parcelNumber: string;
  address: string;
  size: string;
  type: string;
  description?: string;
}

export interface Participant {
  id: string;
  name: string;
  email: string;
  role: 'buyer' | 'seller';
  userId?: string;
  idNumber?: string;
  address?: string;
  signed: boolean;
  signedAt?: string;
}

export interface Signature {
  participantId: string;
  participantName: string;
  role: string;
  timestamp: string;
  hash: string;
}

export interface AuditEntry {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  action: string;
  details: string;
}

export interface BlockchainRecord {
  transactionId: string;
  hash: string;
  timestamp: string;
  blockNumber: number;
  verified: boolean;
  network: string;
}

export interface ContractCase {
  id: string;
  contractNumber: string;
  createdAt: string;
  updatedAt: string;
  status: CaseStatus;
  notaryId: string;
  notaryName: string;
  contractDate: string;
  price: number;
  currency: string;
  paymentMethod: string;
  property: Property;
  participants: Participant[];
  signatures: Signature[];
  auditTrail: AuditEntry[];
  blockchainRecord?: BlockchainRecord;
  clausulaIntabulandi: boolean;
  additionalConsentRequired: boolean;
  additionalConsentSigned: boolean;
  additionalConsentSignedAt?: string;
  contractText?: string;
  notes?: string;
}
