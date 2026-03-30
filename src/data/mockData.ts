import { ContractCase, User } from '@/types';

export const MOCK_USERS: User[] = [
  { id: 'u1', name: 'Ana Kovač', email: 'ana@example.com', role: 'notary' },
  { id: 'u2', name: 'Marko Novak', email: 'marko@example.com', role: 'buyer' },
  { id: 'u3', name: 'Petra Horvat', email: 'petra@example.com', role: 'seller' },
  { id: 'u4', name: 'Ivan Zupan', email: 'ivan@example.com', role: 'registry' },
  { id: 'u5', name: 'System Admin', email: 'admin@example.com', role: 'admin' },
];

export const MOCK_CASES: ContractCase[] = [
  {
    id: 'c1',
    contractNumber: 'SV-2024-001',
    createdAt: '2024-11-15T10:30:00Z',
    updatedAt: '2024-12-01T14:00:00Z',
    status: 'waiting_buyer',
    notaryId: 'u1',
    notaryName: 'Ana Kovač',
    contractDate: '2024-11-15',
    price: 185000,
    currency: 'EUR',
    paymentMethod: 'Bank Transfer',
    property: {
      parcelNumber: '1234/5',
      address: 'Prešernova 12, 1000 Ljubljana',
      size: '85 m²',
      type: 'Apartment',
    },
    participants: [
      { id: 'p1', name: 'Marko Novak', email: 'marko@example.com', role: 'buyer', signed: false },
      { id: 'p2', name: 'Petra Horvat', email: 'petra@example.com', role: 'seller', signed: true, signedAt: '2024-11-20T09:00:00Z' },
    ],
    signatures: [
      { participantId: 'p2', participantName: 'Petra Horvat', role: 'seller', timestamp: '2024-11-20T09:00:00Z', hash: 'a1b2c3d4e5f6' },
    ],
    auditTrail: [
      { id: 'a1', timestamp: '2024-11-15T10:30:00Z', userId: 'u1', userName: 'Ana Kovač', action: 'Case Created', details: 'Contract SV-2024-001 created' },
      { id: 'a2', timestamp: '2024-11-20T09:00:00Z', userId: 'u3', userName: 'Petra Horvat', action: 'Document Signed', details: 'Seller signed the contract' },
    ],
    clausulaIntabulandi: true,
  },
  {
    id: 'c2',
    contractNumber: 'SV-2024-002',
    createdAt: '2024-12-01T08:00:00Z',
    updatedAt: '2024-12-10T16:00:00Z',
    status: 'notarized',
    notaryId: 'u1',
    notaryName: 'Ana Kovač',
    contractDate: '2024-12-01',
    price: 320000,
    currency: 'EUR',
    paymentMethod: 'Mortgage',
    property: {
      parcelNumber: '567/8',
      address: 'Cankarjeva 5, 2000 Maribor',
      size: '120 m²',
      type: 'House',
    },
    participants: [
      { id: 'p3', name: 'Jan Krajnc', email: 'jan@example.com', role: 'buyer', signed: true, signedAt: '2024-12-05T11:00:00Z' },
      { id: 'p4', name: 'Maja Vidmar', email: 'maja@example.com', role: 'seller', signed: true, signedAt: '2024-12-04T14:00:00Z' },
    ],
    signatures: [
      { participantId: 'p4', participantName: 'Maja Vidmar', role: 'seller', timestamp: '2024-12-04T14:00:00Z', hash: 'f6e5d4c3b2a1' },
      { participantId: 'p3', participantName: 'Jan Krajnc', role: 'buyer', timestamp: '2024-12-05T11:00:00Z', hash: 'g7h8i9j0k1l2' },
    ],
    auditTrail: [
      { id: 'a3', timestamp: '2024-12-01T08:00:00Z', userId: 'u1', userName: 'Ana Kovač', action: 'Case Created', details: 'Contract SV-2024-002 created' },
      { id: 'a4', timestamp: '2024-12-04T14:00:00Z', userId: 'u3', userName: 'Maja Vidmar', action: 'Document Signed', details: 'Seller signed' },
      { id: 'a5', timestamp: '2024-12-05T11:00:00Z', userId: 'u2', userName: 'Jan Krajnc', action: 'Document Signed', details: 'Buyer signed' },
      { id: 'a6', timestamp: '2024-12-10T16:00:00Z', userId: 'u1', userName: 'Ana Kovač', action: 'Notarized', details: 'Contract notarized by Ana Kovač' },
    ],
    clausulaIntabulandi: true,
    blockchainRecord: {
      transactionId: '0x7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b',
      hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
      timestamp: '2024-12-10T16:05:00Z',
      blockNumber: 18945672,
      verified: true,
      network: 'Ethereum (Simulated)',
    },
  },
  {
    id: 'c3',
    contractNumber: 'SV-2024-003',
    createdAt: '2024-12-15T09:00:00Z',
    updatedAt: '2024-12-15T09:00:00Z',
    status: 'draft',
    notaryId: 'u1',
    notaryName: 'Ana Kovač',
    contractDate: '2024-12-15',
    price: 95000,
    currency: 'EUR',
    paymentMethod: 'Cash',
    property: {
      parcelNumber: '890/1',
      address: 'Tržaška 22, 6000 Koper',
      size: '55 m²',
      type: 'Studio',
    },
    participants: [
      { id: 'p5', name: 'Luka Mlakar', email: 'luka@example.com', role: 'buyer', signed: false },
      { id: 'p6', name: 'Nina Rupnik', email: 'nina@example.com', role: 'seller', signed: false },
    ],
    signatures: [],
    auditTrail: [
      { id: 'a7', timestamp: '2024-12-15T09:00:00Z', userId: 'u1', userName: 'Ana Kovač', action: 'Case Created', details: 'Contract SV-2024-003 created' },
    ],
    clausulaIntabulandi: false,
  },
];
