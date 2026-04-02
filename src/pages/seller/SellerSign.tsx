import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  ArrowLeft, PenTool, CheckCircle2, Loader2, ShieldAlert, AlertTriangle,
  FileText, MapPin, Shield,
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
  if (!c) return <div className="p-8 text-center text-muted-foreground">Predmet nije pronađen.</div>;

  const myParticipant = c.participants.find(p => p.email === currentUser.email && p.role === 'seller');
  const needsConsent = c.additionalConsentRequired && !c.additionalConsentSigned;
  const alreadySigned = myParticipant?.signed;

  // Generate preview hash
  const previewHash = SHA256(`${c.id}-preview-${new Date().toISOString().split('T')[0]}`).toString();

  const canSign = myParticipant && !alreadySigned && !needsConsent;

  const handleSign = async () => {
    if (!myParticipant) return;
    setSubmitting(true);
    try {
      await signCase(c.id, myParticipant.id);
      toast.success('Ugovor je uspešno potpisan!');
      navigate(`/cases/${c.id}`);
    } catch {
      toast.error('Greška pri potpisivanju.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div>
        <button onClick={() => navigate(-1)} className="text-xs text-muted-foreground hover:text-foreground mb-1 flex items-center gap-1">
          <ArrowLeft className="h-3 w-3" /> Nazad
        </button>
        <h1 className="text-2xl font-display font-bold">Digitalni potpis</h1>
        <p className="text-sm text-muted-foreground mt-1">{c.contractNumber}</p>
      </div>

      {/* Already signed */}
      {alreadySigned && (
        <Card className="border-success/30 bg-success/5">
          <CardContent className="p-6 text-center">
            <CheckCircle2 className="h-10 w-10 text-success mx-auto mb-3" />
            <p className="text-sm font-medium">Već ste potpisali ovaj ugovor.</p>
            <p className="text-xs text-muted-foreground mt-1">
              Potpisan: {myParticipant?.signedAt ? new Date(myParticipant.signedAt).toLocaleString('sr-RS') : '—'}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Blocked by consent */}
      {!alreadySigned && needsConsent && (
        <Card className="border-destructive/30 bg-destructive/5">
          <CardContent className="p-4 flex items-start gap-3">
            <ShieldAlert className="h-5 w-5 text-destructive mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-medium text-destructive">Potpis blokiran</p>
              <p className="text-xs text-muted-foreground mt-1">
                Morate prvo dati saglasnost za prenos prava (Clausula Intabulandi) pre potpisivanja ugovora.
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-3 border-destructive/30 text-destructive hover:bg-destructive/10"
                onClick={() => navigate(`/seller/consent/${c.id}`)}
              >
                <ShieldAlert className="h-3 w-3 mr-1" />
                Dajte saglasnost
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Contract summary */}
      {!alreadySigned && (
        <Card>
          <CardHeader><CardTitle className="text-sm flex items-center gap-2"><FileText className="h-4 w-4" />Rezime ugovora</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <Row label="Ugovor" value={c.contractNumber} />
            <Row label="Cena" value={`${c.price.toLocaleString()} ${c.currency}`} />
            <Row label="Nepokretnost" value={c.property.address || c.property.parcelNumber} />
            <Row label="Notar" value={c.notaryName} />
            <Row label="Clausula" value={c.clausulaIntabulandi ? '✓ Prisutna' : (c.additionalConsentSigned ? '✓ Saglasnost data' : '✗ Potrebna saglasnost')} />
          </CardContent>
        </Card>
      )}

      {/* Blockchain hash preview */}
      {!alreadySigned && (
        <Card>
          <CardHeader><CardTitle className="text-sm flex items-center gap-2"><Shield className="h-4 w-4" />Blockchain verifikacija</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <p className="text-xs text-muted-foreground">
              Vaš potpis će generisati kriptografski hash koji se čuva na blockchain-u.
            </p>
            <div className="bg-muted/50 p-3 rounded-lg">
              <p className="text-xs text-muted-foreground">Predviđeni hash potpisa:</p>
              <p className="text-xs font-mono text-foreground mt-1 break-all">{previewHash}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Sign button */}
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
          Potpišite ugovor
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
