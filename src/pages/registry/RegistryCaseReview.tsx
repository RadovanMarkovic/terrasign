import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import StatusBadge from '@/components/StatusBadge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import {
  Shield, User, MapPin, FileText, CheckCircle2, XCircle,
  ArrowRight, Loader2, Clock, AlertTriangle, ExternalLink, Wallet,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { toast } from 'sonner';
import { useRegistrujNekretninu } from '@/lib/solana/useRegistrujNekretninu';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { supabase } from '@/integrations/supabase/client';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog';

const RegistryCaseReview = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    getCaseById, currentUser, updateCaseStatus,
    addAuditEntry, casesLoading, refetchCases,
  } = useApp();

  const [actionLoading, setActionLoading] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [completedTxHash, setCompletedTxHash] = useState<string | null>(null);

  const { execute: registrujNekretninu, loading: solanaLoading, connected: walletConnected } = useRegistrujNekretninu();
  const wallet = useWallet();

  const c = getCaseById(id!);
  const parcelNumber = c?.property?.parcelNumber?.trim() || '';
  const address = c?.property?.address?.trim() || '';
  const priceValue = c?.price != null ? String(c.price) : '';
  const hasBlockchainPayload = Boolean(parcelNumber && address);
  const blockchainPayload = {
    parcel_number: parcelNumber,
    cena: priceValue,
    address,
  };

  if (casesLoading) {
    return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  if (!c) return <div className="p-8 text-center text-muted-foreground">Case not found.</div>;

  const handleDecision = async (decision: 'completed' | 'rejected') => {
    setActionLoading(true);
    try {
      if (decision === 'completed') {
        if (!walletConnected) {
          toast.error('Please connect your Solana wallet first.');
          setActionLoading(false);
          return;
        }

        if (!hasBlockchainPayload) {
          toast.error('Case data is incomplete. Parcel number and address are required before writing to blockchain.');
          setActionLoading(false);
          return;
        }

        console.log('Blockchain Payload:', blockchainPayload);

        const txHash = await registrujNekretninu({
          brojParcele: blockchainPayload.parcel_number,
          cena: blockchainPayload.cena,
          adresaNekretnine: blockchainPayload.address,
        });

        await supabase.from('blockchain_records').insert({
          case_id: c.id,
          transaction_id: txHash,
          document_hash: txHash,
          network: 'Solana Devnet',
          verified: true,
          block_number: null,
        });

        await updateCaseStatus(c.id, 'completed');
        await addAuditEntry(c.id, 'Registration Completed (On-Chain)', `Property registered on Solana Devnet. Tx: ${txHash}`);
        await refetchCases();
        setCompletedTxHash(txHash);
        toast.success('Registration completed! On-chain transaction confirmed.');
      } else if (decision === 'rejected') {
        if (!rejectionReason.trim()) {
          toast.error('Please provide a reason for rejection.');
          setActionLoading(false);
          return;
        }
        await updateCaseStatus(c.id, 'rejected');
        await addAuditEntry(c.id, 'Registration Rejected', `Reason: ${rejectionReason}`);
        toast.success('Case has been rejected.');
      }
      if (!completedTxHash) navigate('/');
    } catch (err: any) {
      toast.error(err.message || 'Action failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRequestInfo = async () => {
    setActionLoading(true);
    try {
      await addAuditEntry(c.id, 'Additional Information Requested', 'Registry Officer requested additional information before proceeding.');
      toast.success('Additional information request logged.');
    } catch (err: any) {
      toast.error(err.message || 'Action failed');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <button onClick={() => navigate('/')} className="text-xs text-muted-foreground hover:text-foreground mb-1">← Back to Dashboard</button>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold">{c.contractNumber}</h1>
            <div className="flex items-center gap-2 mt-1">
              <StatusBadge status={c.status} />
              {c.blockchainRecord?.verified && (
                <Badge variant="outline" className="text-success border-success/30 text-xs">
                  <Shield className="h-3 w-3 mr-1" />Blockchain Verified
                </Badge>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Digital Proof Section */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Shield className="h-4 w-4 text-primary" />
              Digital Proof & Verification
            </CardTitle>
          </CardHeader>
          <CardContent>
            {c.blockchainRecord ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Badge className="bg-success/15 text-success border-0">
                    <CheckCircle2 className="h-3 w-3 mr-1" />Verified — Document Integrity Confirmed
                  </Badge>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-xs text-muted-foreground">Transaction Hash</p>
                    <p className="font-mono text-xs break-all mt-0.5">{c.blockchainRecord.transactionId}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Network</p>
                    <p className="text-xs mt-0.5">{c.blockchainRecord.network}</p>
                  </div>
                </div>
                {c.blockchainRecord.network?.includes('Solana') && (
                  <a
                    href={`https://solscan.io/tx/${c.blockchainRecord.transactionId}?cluster=devnet`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-primary hover:underline mt-1"
                  >
                    <ExternalLink className="h-3 w-3" />View on Solscan
                  </a>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-3 py-2">
                <AlertTriangle className="h-5 w-5 text-warning" />
                <p className="text-sm text-muted-foreground">No blockchain record yet. One will be generated upon registration completion.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Participant Data */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {c.participants.map(p => (
          <motion.div key={p.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2 capitalize">
                  <User className="h-4 w-4" />{p.role}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <Row label="Name" value={p.name} />
                <Row label="Email" value={p.email || '—'} />
                <Row label="ID Number" value={p.idNumber || '—'} />
                <Row label="Address" value={p.address || '—'} />
                <div className="flex justify-between items-center pt-1">
                  <span className="text-muted-foreground">Signed</span>
                  {p.signed ? (
                    <Badge className="bg-success/15 text-success border-0 text-xs">
                      <CheckCircle2 className="h-3 w-3 mr-1" />Signed
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-muted-foreground text-xs">
                      <XCircle className="h-3 w-3 mr-1" />Pending
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Property & Contract Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <MapPin className="h-4 w-4" />Property Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <Row label="Parcel Number" value={c.property.parcelNumber || '—'} />
            <Row label="Address" value={c.property.address || '—'} />
            <Row label="Size" value={c.property.size || '—'} />
            <Row label="Type" value={c.property.type} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <FileText className="h-4 w-4" />Contract Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <Row label="Contract #" value={c.contractNumber} />
            <Row label="Date" value={new Date(c.contractDate).toLocaleDateString()} />
            <Row label="Price" value={`${c.price.toLocaleString()} ${c.currency}`} />
            <Row label="Payment" value={c.paymentMethod} />
            <Row label="Notary" value={c.notaryName} />
            <Row label="Clausula Intabulandi" value={c.clausulaIntabulandi ? '✓ Present' : '✗ Missing'} />
          </CardContent>
        </Card>
      </div>

      {/* Contract Text (read-only) */}
      {c.contractText && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <FileText className="h-4 w-4" />Contract Text (Read-Only)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-muted/50 rounded-lg p-4 max-h-60 overflow-y-auto">
              <p className="text-sm whitespace-pre-wrap text-muted-foreground">{c.contractText}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Final Decision Panel */}
      {c.status === 'submitted_registry' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="border-primary/30 bg-primary/5">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <ArrowRight className="h-4 w-4 text-primary" />
                Final Decision
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Wallet connection status */}
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 border">
                <Wallet className="h-5 w-5 text-primary" />
                <div className="flex-1">
                  <p className="text-sm font-medium">Solana Wallet</p>
                  <p className="text-xs text-muted-foreground">
                    {walletConnected
                      ? `Connected: ${wallet.publicKey?.toBase58().slice(0, 8)}...${wallet.publicKey?.toBase58().slice(-4)}`
                      : 'Connect your wallet to register on-chain'}
                  </p>
                </div>
                <WalletMultiButton style={{
                  backgroundColor: 'hsl(var(--primary))',
                  borderRadius: '0.5rem',
                  fontSize: '0.75rem',
                  height: '2rem',
                  padding: '0 1rem',
                }} />
              </div>

              {!hasBlockchainPayload && (
                <div className="rounded-lg border border-warning/30 bg-warning/10 p-3 text-sm text-warning-foreground">
                  Missing blockchain data. Parcel number, property address, and price must be loaded before finalizing registration.
                </div>
              )}

              <p className="text-sm text-muted-foreground">
                Review the case details above and make a final decision. "Registration Completed" will execute an on-chain Solana transaction.
              </p>

              {showRejectForm && (
                <div className="space-y-2">
                  <label className="text-sm font-medium">Reason for Rejection</label>
                  <Textarea
                    placeholder="Provide a detailed reason for rejecting this registration..."
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    rows={3}
                  />
                </div>
              )}

              <div className="flex flex-wrap gap-3">
                <Button
                  disabled={actionLoading || solanaLoading || !walletConnected || !hasBlockchainPayload}
                  onClick={() => handleDecision('completed')}
                  className="bg-success hover:bg-success/90 text-success-foreground"
                >
                  {solanaLoading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <CheckCircle2 className="h-4 w-4 mr-2" />}
                  {!walletConnected ? 'Connect Wallet to Finalize' : 'Confirm & Write to Blockchain'}
                </Button>
                <Button
                  variant="outline"
                  disabled={actionLoading}
                  onClick={handleRequestInfo}
                >
                  <AlertTriangle className="h-4 w-4 mr-2" />
                  Additional Info Required
                </Button>
                {!showRejectForm ? (
                  <Button
                    variant="destructive"
                    disabled={actionLoading}
                    onClick={() => setShowRejectForm(true)}
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    Reject
                  </Button>
                ) : (
                  <div className="flex gap-2">
                    <Button
                      variant="destructive"
                      disabled={actionLoading || !rejectionReason.trim()}
                      onClick={() => handleDecision('rejected')}
                    >
                      <XCircle className="h-4 w-4 mr-2" />
                      Confirm Rejection
                    </Button>
                    <Button
                      variant="ghost"
                      disabled={actionLoading}
                      onClick={() => { setShowRejectForm(false); setRejectionReason(''); }}
                    >
                      Cancel
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Audit Trail */}
      {c.auditTrail.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Clock className="h-4 w-4" />Audit Trail
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-0">
              {c.auditTrail.map((a, i) => (
                <div key={a.id} className="flex gap-4 pb-4 last:pb-0">
                  <div className="flex flex-col items-center">
                    <div className="h-2 w-2 rounded-full bg-primary mt-2" />
                    {i < c.auditTrail.length - 1 && <div className="flex-1 w-px bg-border" />}
                  </div>
                  <div className="pb-2">
                    <p className="text-sm font-medium">{a.action}</p>
                    <p className="text-xs text-muted-foreground">{a.details}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {a.userName} · {new Date(a.timestamp).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Blockchain Confirmation Dialog */}
      <Dialog open={!!completedTxHash} onOpenChange={(open) => { if (!open) { setCompletedTxHash(null); navigate('/'); } }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-success">
              <CheckCircle2 className="h-5 w-5" />
              Contract Recorded on Blockchain
            </DialogTitle>
            <DialogDescription>
              The property has been successfully registered on Solana Devnet. The contract is now complete.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Transaction Hash</p>
              <p className="font-mono text-xs break-all bg-muted/50 p-2 rounded">{completedTxHash}</p>
            </div>
            <a
              href={`https://solscan.io/tx/${completedTxHash}?cluster=devnet`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
            >
              <ExternalLink className="h-3.5 w-3.5" />View on Solscan
            </a>
          </div>
          <DialogFooter>
            <Button onClick={() => { setCompletedTxHash(null); navigate('/'); }}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

const Row = ({ label, value }: { label: string; value: string }) => (
  <div className="flex justify-between">
    <span className="text-muted-foreground">{label}</span>
    <span className="font-medium text-right">{value}</span>
  </div>
);

export default RegistryCaseReview;
