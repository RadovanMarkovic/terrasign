import React, { createContext, useContext, useCallback } from 'react';
import { ContractCase, User, CaseStatus, AuditEntry, Signature, Property, Participant, BlockchainRecord } from '@/types';
import { useAuth } from '@/hooks/useAuth';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import SHA256 from 'crypto-js/sha256';

interface AppContextType {
  currentUser: User;
  cases: ContractCase[];
  casesLoading: boolean;
  getCaseById: (id: string) => ContractCase | undefined;
  createCase: (data: CreateCaseInput) => Promise<ContractCase>;
  updateCaseStatus: (caseId: string, status: CaseStatus) => Promise<void>;
  signCase: (caseId: string, participantId: string) => Promise<void>;
  signAdditionalConsent: (caseId: string) => Promise<void>;
  addAuditEntry: (caseId: string, action: string, details: string) => Promise<void>;
  generateBlockchainRecord: (caseId: string, txSignature?: string) => Promise<void>;
  searchCases: (query: string) => ContractCase[];
  refetchCases: () => void;
}

interface CreateCaseInput {
  contractDate: string;
  price: number;
  currency: string;
  paymentMethod: string;
  clausulaIntabulandi: boolean;
  contractText?: string;
  property: { parcelNumber: string; address: string; size: string; type: string };
  participants: { name: string; email: string; role: 'buyer' | 'seller' }[];
}

const AppContext = createContext<AppContextType | null>(null);

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};

// Transform DB rows into ContractCase
function transformCase(
  caseRow: any,
  property: any,
  participants: any[],
  signatures: any[],
  auditTrail: any[],
  blockchainRecord: any | null,
  notaryProfile: any | null,
): ContractCase {
  return {
    id: caseRow.id,
    contractNumber: caseRow.contract_number,
    createdAt: caseRow.created_at,
    updatedAt: caseRow.updated_at,
    status: caseRow.status as CaseStatus,
    notaryId: caseRow.notary_id,
    notaryName: notaryProfile?.full_name || 'Unknown',
    contractDate: caseRow.contract_date,
    price: Number(caseRow.price),
    currency: caseRow.currency,
    paymentMethod: caseRow.payment_method,
    clausulaIntabulandi: caseRow.clausula_intabulandi,
    additionalConsentRequired: caseRow.additional_consent_required,
    additionalConsentSigned: caseRow.additional_consent_signed,
    additionalConsentSignedAt: caseRow.additional_consent_signed_at,
    contractText: caseRow.contract_text,
    notes: caseRow.notes,
    property: property ? {
      parcelNumber: property.parcel_number,
      address: property.address,
      size: property.size || '',
      type: property.property_type,
      description: property.description,
    } : { parcelNumber: '', address: '', size: '', type: '' },
    participants: participants.map(p => ({
      id: p.id,
      name: p.name,
      email: p.email || '',
      role: p.participant_role as 'buyer' | 'seller',
      userId: p.user_id || undefined,
      idNumber: p.id_number,
      address: p.address,
      signed: p.signed,
      signedAt: p.signed_at,
    })),
    signatures: signatures.map(s => ({
      participantId: s.participant_id,
      participantName: s.participant_name,
      role: s.participant_role,
      timestamp: s.signed_at,
      hash: s.hash,
    })),
    auditTrail: auditTrail.map(a => ({
      id: a.id,
      timestamp: a.created_at,
      userId: a.user_id || '',
      userName: a.user_name,
      action: a.action,
      details: a.details || '',
    })),
    blockchainRecord: blockchainRecord ? {
      transactionId: blockchainRecord.transaction_id,
      hash: blockchainRecord.document_hash,
      timestamp: blockchainRecord.created_at,
      blockNumber: blockchainRecord.block_number || 0,
      verified: blockchainRecord.verified,
      network: blockchainRecord.network,
    } : undefined,
  };
}

async function fetchAllCases(): Promise<ContractCase[]> {
  const { data: casesData, error: casesErr } = await supabase.from('cases').select('*').order('created_at', { ascending: false });
  if (casesErr || !casesData) return [];

  const caseIds = casesData.map(c => c.id);
  if (caseIds.length === 0) return [];

  // Fetch all related data in parallel
  const [propsRes, partsRes, sigsRes, auditRes, bcRes, notaryIds] = await Promise.all([
    supabase.from('properties').select('*').in('case_id', caseIds),
    supabase.from('case_participants').select('*').in('case_id', caseIds),
    supabase.from('signatures').select('*').in('case_id', caseIds),
    supabase.from('audit_trail').select('*').in('case_id', caseIds).order('created_at', { ascending: true }),
    supabase.from('blockchain_records').select('*').in('case_id', caseIds),
    Promise.resolve([...new Set(casesData.map(c => c.notary_id))]),
  ]);

  // Fetch notary profiles
  const { data: profiles } = await supabase.from('profiles').select('user_id, full_name').in('user_id', notaryIds as string[]);
  const profileMap = new Map((profiles || []).map(p => [p.user_id, p]));

  return casesData.map(c => {
    const prop = (propsRes.data || []).find(p => p.case_id === c.id);
    const parts = (partsRes.data || []).filter(p => p.case_id === c.id);
    const sigs = (sigsRes.data || []).filter(s => s.case_id === c.id);
    const audit = (auditRes.data || []).filter(a => a.case_id === c.id);
    const bc = (bcRes.data || []).find(b => b.case_id === c.id) || null;
    const notary = profileMap.get(c.notary_id) || null;
    return transformCase(c, prop, parts, sigs, audit, bc, notary);
  });
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const currentUser: User = user
    ? { id: user.id, name: user.fullName, email: user.email, role: user.role }
    : { id: 'anon', name: 'Anonymous', email: '', role: 'buyer' };

  const { data: cases = [], isLoading: casesLoading, refetch: refetchCases } = useQuery({
    queryKey: ['cases'],
    queryFn: fetchAllCases,
    enabled: !!user,
  });

  const getCaseById = useCallback((id: string) => cases.find(c => c.id === id), [cases]);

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

  const createCase = useCallback(async (data: CreateCaseInput): Promise<ContractCase> => {
    // 1. Generate contract number
    const { data: contractNumData, error: contractNumErr } = await supabase.rpc('generate_contract_number');
    if (contractNumErr || !contractNumData) throw new Error(contractNumErr?.message || 'Failed to generate contract number');
    const contractNumber = contractNumData as string;

    // 2. Insert case
    const { data: newCase, error: caseErr } = await supabase.from('cases').insert({
      contract_number: contractNumber,
      contract_date: data.contractDate,
      price: data.price,
      currency: data.currency,
      payment_method: data.paymentMethod,
      clausula_intabulandi: data.clausulaIntabulandi,
      contract_text: data.contractText || null,
      additional_consent_required: !data.clausulaIntabulandi,
      notary_id: currentUser.id,
      status: 'draft' as const,
    }).select().single();

    if (caseErr || !newCase) throw new Error(caseErr?.message || 'Failed to create case');

    // 2. Insert property
    await supabase.from('properties').insert({
      case_id: newCase.id,
      parcel_number: data.property.parcelNumber,
      address: data.property.address,
      size: data.property.size,
      property_type: data.property.type.toLowerCase() as any,
    });

    // 3. Insert participants
    await supabase.from('case_participants').insert(
      data.participants.map(p => ({
        case_id: newCase.id,
        name: p.name,
        email: p.email,
        participant_role: p.role as any,
      }))
    );

    // 4. Audit entry
    await supabase.from('audit_trail').insert({
      case_id: newCase.id,
      user_id: currentUser.id,
      user_name: currentUser.name,
      action: 'Case Created',
      details: `Contract ${contractNumber} created`,
    });

    await queryClient.invalidateQueries({ queryKey: ['cases'] });
    // Return a minimal object for navigation
    return { id: newCase.id, contractNumber: newCase.contract_number } as ContractCase;
  }, [currentUser, queryClient]);

  const updateCaseStatus = useCallback(async (caseId: string, status: CaseStatus) => {
    await supabase.from('cases').update({ status: status as any }).eq('id', caseId);
    await supabase.from('audit_trail').insert({
      case_id: caseId,
      user_id: currentUser.id,
      user_name: currentUser.name,
      action: 'Status Changed',
      details: `Status changed to ${status}`,
    });
    await queryClient.invalidateQueries({ queryKey: ['cases'] });
  }, [currentUser, queryClient]);

  const signCase = useCallback(async (caseId: string, participantId: string) => {
    const c = cases.find(c => c.id === caseId);
    const participant = c?.participants.find(p => p.id === participantId);
    if (!participant || participant.signed) return;

    const now = new Date().toISOString();
    const hash = SHA256(`${caseId}-${participantId}-${now}`).toString();

    // Update participant
    await supabase.from('case_participants').update({ signed: true, signed_at: now }).eq('id', participantId);

    // Insert signature
    await supabase.from('signatures').insert({
      case_id: caseId,
      participant_id: participantId,
      participant_name: participant.name,
      participant_role: participant.role,
      hash,
      user_id: currentUser.id,
    });

    // Audit
    await supabase.from('audit_trail').insert({
      case_id: caseId,
      user_id: currentUser.id,
      user_name: currentUser.name,
      action: 'Document Signed',
      details: `${participant.name} (${participant.role}) signed the contract`,
    });

    await queryClient.invalidateQueries({ queryKey: ['cases'] });
  }, [cases, currentUser, queryClient]);

  const signAdditionalConsent = useCallback(async (caseId: string) => {
    await supabase.from('cases').update({
      additional_consent_signed: true,
      additional_consent_signed_at: new Date().toISOString(),
    } as any).eq('id', caseId);

    await supabase.from('audit_trail').insert({
      case_id: caseId,
      user_id: currentUser.id,
      user_name: currentUser.name,
      action: 'Additional Consent Signed',
      details: 'Seller signed additional consent for registration (clausula intabulandi missing)',
    });

    await queryClient.invalidateQueries({ queryKey: ['cases'] });
  }, [currentUser, queryClient]);

  const addAuditEntry = useCallback(async (caseId: string, action: string, details: string) => {
    await supabase.from('audit_trail').insert({
      case_id: caseId,
      user_id: currentUser.id,
      user_name: currentUser.name,
      action,
      details,
    });
    await queryClient.invalidateQueries({ queryKey: ['cases'] });
  }, [currentUser, queryClient]);

  const generateBlockchainRecord = useCallback(async (caseId: string, txSignature?: string) => {
    const c = cases.find(c => c.id === caseId);
    if (!c) return;

    const docContent = JSON.stringify({ id: c.id, contractNumber: c.contractNumber, price: c.price, property: c.property, participants: c.participants });
    const hash = SHA256(docContent).toString();

    // Use the real Solana tx signature if provided, otherwise throw
    const txId = txSignature;
    if (!txId) throw new Error('A real Solana transaction signature is required.');

    await supabase.from('blockchain_records').insert({
      case_id: caseId,
      transaction_id: txId,
      document_hash: hash,
      block_number: null,
      network: 'Solana Devnet',
      verified: true,
    });

    await supabase.from('audit_trail').insert({
      case_id: caseId,
      user_id: currentUser.id,
      user_name: currentUser.name,
      action: 'Blockchain Verified',
      details: `Property registered on Solana Devnet. Tx: ${txId}`,
    });

    await queryClient.invalidateQueries({ queryKey: ['cases'] });
  }, [cases, currentUser, queryClient]);

  return (
    <AppContext.Provider value={{
      currentUser, cases, casesLoading, getCaseById, createCase,
      updateCaseStatus, signCase, signAdditionalConsent, addAuditEntry,
      generateBlockchainRecord, searchCases, refetchCases,
    }}>
      {children}
    </AppContext.Provider>
  );
};
