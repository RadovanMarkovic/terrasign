import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  ArrowLeft, PenTool, CheckCircle2, Loader2, ShieldAlert,
  FileText, Shield,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import SHA256 from 'crypto-js/sha256';

const SellerSign = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getCaseById, currentUser, signCase, casesLoading } = useApp();
  const [submitting, setSubmitting] = useState(false);

  if (casesLoading) {
    return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  const c = getCaseById(id!);
  if (!c) return <div className="p-8 text-center text-muted-foreground">Case not found.</div>;

  const myParticipant = c.participants.find(p => (p.email === currentUser.email || (p as any).userId === currentUser.id) && p.role === 'seller');

  // Debug logging
  console.log('[SellerSign] Current User ID:', currentUser.id);
  console.log('[SellerSign] Current User Email:', currentUser.email);
  console.log('[SellerSign] Participants:', c.participants.map(p => ({ name: p.name, email: p.email, role: p.role })));
  console.log('[SellerSign] My Participant:', myParticipant);
  const needsConsent = c.additionalConsentRequired && !c.additionalConsentSigned;
  const alreadySigned = myParticipant?.signed;

  const previewHash = SHA256(`${c.id}-preview-${new Date().toISOString().split('T')[0]}`).toString();
  const canSign = myParticipant && !alreadySigned && !needsConsent;

  const handleSign = async () => {
    if (!myParticipant) return;
    setSubmitting(true);
    try {
      await signCase(c.id, myParticipant.id);
      toast.success('Contract signed successfully!');
      navigate(`/cases/${c.id}`);
    } catch {
      toast.error('Error while signing.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div>
        <button onClick={() => navigate(-1)} className="text-xs text-muted-foreground hover:text-foreground mb-1 flex items-center gap-1">
          <ArrowLeft className="h-3 w-3" /> Back
        </button>
        <h1 className="text-2xl font-display font-bold">Digital Signature</h1>
        <p className="text-sm text-muted-foreground mt-1">{c.contractNumber}</p>
      </div>

      {alreadySigned && (
        <Card className="border-success/30 bg-success/5">
          <CardContent className="p-6 text-center">
            <CheckCircle2 className="h-10 w-10 text-success mx-auto mb-3" />
            <p className="text-sm font-medium">You have already signed this contract.</p>
            <p className="text-xs text-muted-foreground mt-1">
              Signed: {myParticipant?.signedAt ? new Date(myParticipant.signedAt).toLocaleString() : '—'}
            </p>
          </CardContent>
        </Card>
      )}

      {!alreadySigned && needsConsent && (
        <Card className="border-destructive/30 bg-destructive/5">
          <CardContent className="p-4 flex items-start gap-3">
            <ShieldAlert className="h-5 w-5 text-destructive mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-medium text-destructive">Signing Blocked</p>
              <p className="text-xs text-muted-foreground mt-1">
                You must first provide transfer consent (Clausula Intabulandi) before signing this contract.
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-3 border-destructive/30 text-destructive hover:bg-destructive/10"
                onClick={() => navigate(`/seller/consent/${c.id}`)}
              >
                <ShieldAlert className="h-3 w-3 mr-1" />
                Provide Consent
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {!alreadySigned && (
        <Card>
          <CardHeader><CardTitle className="text-sm flex items-center gap-2"><FileText className="h-4 w-4" />Contract Summary</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <Row label="Contract" value={c.contractNumber} />
            <Row label="Price" value={`${c.price.toLocaleString()} ${c.currency}`} />
            <Row label="Property" value={c.property.address || c.property.parcelNumber} />
            <Row label="Notary" value={c.notaryName} />
            <Row label="Clausula" value={c.clausulaIntabulandi ? '✓ Present' : (c.additionalConsentSigned ? '✓ Consent Given' : '✗ Consent Required')} />
          </CardContent>
        </Card>
      )}

      {!alreadySigned && (
        <Card>
          <CardHeader><CardTitle className="text-sm flex items-center gap-2"><Shield className="h-4 w-4" />Blockchain Verification</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <p className="text-xs text-muted-foreground">
              Your signature will generate a cryptographic hash stored on the blockchain.
            </p>
            <div className="bg-muted/50 p-3 rounded-lg">
              <p className="text-xs text-muted-foreground">Expected signature hash:</p>
              <p className="text-xs font-mono text-foreground mt-1 break-all">{previewHash}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {canSign && (
        <Button
          className="w-full bg-success hover:bg-success/90 text-success-foreground"
          disabled={submitting}
          onClick={handleSign}
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
          ) : (
            <PenTool className="h-4 w-4 mr-2" />
          )}
          Sign Contract
        </Button>
      )}
    </div>
  );
};

const Row = ({ label, value }: { label: string; value: string }) => (
  <div className="flex justify-between">
    <span className="text-muted-foreground">{label}</span>
    <span className="font-medium">{value}</span>
  </div>
);

export default SellerSign;
