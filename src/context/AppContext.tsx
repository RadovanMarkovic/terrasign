import React, { createContext, useContext, useState, useCallback } from 'react';
import { ContractCase, User, CaseStatus, AuditEntry, Signature } from '@/types';
import { MOCK_CASES, MOCK_USERS } from '@/data/mockData';
import SHA256 from 'crypto-js/sha256';

interface AppContextType {
  currentUser: User;
  setCurrentUser: (user: User) => void;
  users: User[];
  cases: ContractCase[];
  getCaseById: (id: string) => ContractCase | undefined;
  createCase: (c: Omit<ContractCase, 'id' | 'createdAt' | 'updatedAt' | 'signatures' | 'auditTrail' | 'blockchainRecord'>) => ContractCase;
  updateCaseStatus: (caseId: string, status: CaseStatus) => void;
  signCase: (caseId: string, participantId: string) => void;
  addAuditEntry: (caseId: string, action: string, details: string) => void;
  generateBlockchainRecord: (caseId: string) => void;
  searchCases: (query: string) => ContractCase[];
}

const AppContext = createContext<AppContextType | null>(null);

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User>(MOCK_USERS[0]);
  const [cases, setCases] = useState<ContractCase[]>(MOCK_CASES);

  const getCaseById = useCallback((id: string) => cases.find(c => c.id === id), [cases]);

  const createCase = useCallback((data: Omit<ContractCase, 'id' | 'createdAt' | 'updatedAt' | 'signatures' | 'auditTrail' | 'blockchainRecord'>) => {
    const now = new Date().toISOString();
    const newCase: ContractCase = {
      ...data,
      id: `c${Date.now()}`,
      createdAt: now,
      updatedAt: now,
      signatures: [],
      auditTrail: [{
        id: `a${Date.now()}`,
        timestamp: now,
        userId: currentUser.id,
        userName: currentUser.name,
        action: 'Case Created',
        details: `Contract ${data.contractNumber} created`,
      }],
    };
    setCases(prev => [...prev, newCase]);
    return newCase;
  }, [currentUser]);

  const updateCaseStatus = useCallback((caseId: string, status: CaseStatus) => {
    setCases(prev => prev.map(c => {
      if (c.id !== caseId) return c;
      const now = new Date().toISOString();
      const entry: AuditEntry = {
        id: `a${Date.now()}`,
        timestamp: now,
        userId: currentUser.id,
        userName: currentUser.name,
        action: 'Status Changed',
        details: `Status changed to ${status}`,
      };
      return { ...c, status, updatedAt: now, auditTrail: [...c.auditTrail, entry] };
    }));
  }, [currentUser]);

  const signCase = useCallback((caseId: string, participantId: string) => {
    setCases(prev => prev.map(c => {
      if (c.id !== caseId) return c;
      const now = new Date().toISOString();
      const participant = c.participants.find(p => p.id === participantId);
      if (!participant || participant.signed) return c;

      const hash = SHA256(`${caseId}-${participantId}-${now}`).toString();
      const sig: Signature = {
        participantId,
        participantName: participant.name,
        role: participant.role,
        timestamp: now,
        hash,
      };
      const entry: AuditEntry = {
        id: `a${Date.now()}`,
        timestamp: now,
        userId: currentUser.id,
        userName: currentUser.name,
        action: 'Document Signed',
        details: `${participant.name} (${participant.role}) signed the contract`,
      };
      const updatedParticipants = c.participants.map(p =>
        p.id === participantId ? { ...p, signed: true, signedAt: now } : p
      );
      return {
        ...c,
        updatedAt: now,
        participants: updatedParticipants,
        signatures: [...c.signatures, sig],
        auditTrail: [...c.auditTrail, entry],
      };
    }));
  }, [currentUser]);

  const addAuditEntry = useCallback((caseId: string, action: string, details: string) => {
    setCases(prev => prev.map(c => {
      if (c.id !== caseId) return c;
      const entry: AuditEntry = {
        id: `a${Date.now()}`,
        timestamp: new Date().toISOString(),
        userId: currentUser.id,
        userName: currentUser.name,
        action,
        details,
      };
      return { ...c, auditTrail: [...c.auditTrail, entry] };
    }));
  }, [currentUser]);

  const generateBlockchainRecord = useCallback((caseId: string) => {
    setCases(prev => prev.map(c => {
      if (c.id !== caseId) return c;
      const now = new Date().toISOString();
      const docContent = JSON.stringify({ id: c.id, contractNumber: c.contractNumber, price: c.price, property: c.property, participants: c.participants });
      const hash = SHA256(docContent).toString();
      const txId = '0x' + SHA256(`tx-${caseId}-${now}`).toString().substring(0, 40);
      const record = {
        transactionId: txId,
        hash,
        timestamp: now,
        blockNumber: Math.floor(Math.random() * 1000000) + 18000000,
        verified: true,
        network: 'Ethereum (Simulated)',
      };
      const entry: AuditEntry = {
        id: `a${Date.now()}`,
        timestamp: now,
        userId: currentUser.id,
        userName: currentUser.name,
        action: 'Blockchain Verified',
        details: `Document hash recorded on blockchain: ${hash.substring(0, 16)}...`,
      };
      return { ...c, updatedAt: now, blockchainRecord: record, auditTrail: [...c.auditTrail, entry] };
    }));
  }, [currentUser]);

  const searchCases = useCallback((query: string) => {
    const q = query.toLowerCase();
    return cases.filter(c =>
      c.contractNumber.toLowerCase().includes(q) ||
      c.property.parcelNumber.toLowerCase().includes(q) ||
      c.property.address.toLowerCase().includes(q) ||
      c.status.toLowerCase().includes(q) ||
      c.participants.some(p => p.name.toLowerCase().includes(q))
    );
  }, [cases]);

  return (
    <AppContext.Provider value={{
      currentUser, setCurrentUser, users: MOCK_USERS, cases,
      getCaseById, createCase, updateCaseStatus, signCase,
      addAuditEntry, generateBlockchainRecord, searchCases,
    }}>
      {children}
    </AppContext.Provider>
  );
};
