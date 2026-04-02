import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { ArrowLeft, ShieldAlert, CheckCircle2, Loader2, Scale } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

const SellerTransferConsent = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getCaseById, signAdditionalConsent, addAuditEntry, casesLoading } = useApp();
  const [checks, setChecks] = useState({ understand: false, consent: false });
  const [submitting, setSubmitting] = useState(false);

  if (casesLoading) {
    return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  const c = getCaseById(id!);
  if (!c) return <div className="p-8 text-center text-muted-foreground">Predmet nije pronađen.</div>;

  if (!c.additionalConsentRequired) {
    return (
      <div className="max-w-xl mx-auto space-y-6">
        <button onClick={() => navigate(-1)} className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">
          <ArrowLeft className="h-3 w-3" /> Nazad
        </button>
        <Card className="border-success/30 bg-success/5">
          <CardContent className="p-6 text-center">
            <CheckCircle2 className="h-10 w-10 text-success mx-auto mb-3" />
            <p className="text-sm font-medium">Clausula Intabulandi je prisutna u ugovoru.</p>
            <p className="text-xs text-muted-foreground mt-1">Dodatna saglasnost nije potrebna.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (c.additionalConsentSigned) {
    return (
      <div className="max-w-xl mx-auto space-y-6">
        <button onClick={() => navigate(-1)} className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">
          <ArrowLeft className="h-3 w-3" /> Nazad
        </button>
        <Card className="border-success/30 bg-success/5">
          <CardContent className="p-6 text-center">
            <CheckCircle2 className="h-10 w-10 text-success mx-auto mb-3" />
            <p className="text-sm font-medium">Saglasnost je već data.</p>
            <p className="text-xs text-muted-foreground mt-1">
              Potpisano: {c.additionalConsentSignedAt ? new Date(c.additionalConsentSignedAt).toLocaleString('sr-RS') : '—'}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const allChecked = checks.understand && checks.consent;

  const handleConsent = async () => {
    setSubmitting(true);
    try {
      // Log that seller viewed and accepted clausula warning
      await addAuditEntry(
        c.id,
        'Clausula Warning Viewed & Accepted',
        'Seller explicitly viewed the clausula intabulandi legal warning and confirmed understanding of irrevocable consent for ownership transfer.'
      );
      await signAdditionalConsent(c.id);
      toast.success('Saglasnost za prenos prava je uspešno data.');
      navigate(`/cases/${c.id}`);
    } catch {
      toast.error('Greška pri davanju saglasnosti.');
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
        <h1 className="text-2xl font-display font-bold">Saglasnost za prenos prava</h1>
        <p className="text-sm text-muted-foreground mt-1">{c.contractNumber}</p>
      </div>

      {/* Legal Warning Card */}
      <Card className="border-2 border-warning/50 bg-warning/5">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2 text-warning">
            <ShieldAlert className="h-5 w-5" />
            Pravno upozorenje — Clausula Intabulandi
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-warning/10 border border-warning/20 rounded-lg p-4">
            <p className="text-sm font-semibold text-foreground leading-relaxed">
              Potpisivanjem ovog ugovora dajete neopozivu saglasnost da kupac upiše pravo
              svojine u Katastru nepokretnosti bez daljeg učešća sa vaše strane.
            </p>
          </div>

          <div className="bg-card border rounded-lg p-4 space-y-2">
            <div className="flex items-start gap-2">
              <Scale className="h-4 w-4 text-primary mt-0.5 shrink-0" />
              <p className="text-xs text-muted-foreground">
                Ova klauzula ima neposredno pravno dejstvo i daje kupcu pravo na prenos vlasništva
                u katastru bez vašeg daljeg prisustva ili saglasnosti.
              </p>
            </div>
            <div className="flex items-start gap-2">
              <Scale className="h-4 w-4 text-primary mt-0.5 shrink-0" />
              <p className="text-xs text-muted-foreground">
                Jednom potpisana, ova saglasnost je neopoziva i pravno obavezujuća.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Mandatory Checkboxes */}
      <Card>
        <CardContent className="p-5 space-y-4">
          <div className="flex items-start gap-3">
            <Checkbox
              id="understand"
              checked={checks.understand}
              onCheckedChange={(v) => setChecks(p => ({ ...p, understand: !!v }))}
              className="mt-0.5"
            />
            <label htmlFor="understand" className="text-sm cursor-pointer leading-relaxed">
              Razumem da ova klauzula ima neposredno pravno dejstvo i daje kupcu pravo na
              prenos vlasništva.
            </label>
          </div>

          <div className="flex items-start gap-3">
            <Checkbox
              id="consent"
              checked={checks.consent}
              onCheckedChange={(v) => setChecks(p => ({ ...p, consent: !!v }))}
              className="mt-0.5"
            />
            <label htmlFor="consent" className="text-sm cursor-pointer leading-relaxed">
              Dajem neopozivu saglasnost za upis prava svojine u korist kupca u Katastru
              nepokretnosti, bez daljeg prisustva sa moje strane.
            </label>
          </div>
        </CardContent>
      </Card>

      <Button
        className="w-full"
        disabled={!allChecked || submitting}
        onClick={handleConsent}
        variant={allChecked ? 'default' : 'outline'}
      >
        {submitting ? (
          <Loader2 className="h-4 w-4 animate-spin mr-2" />
        ) : (
          <CheckCircle2 className="h-4 w-4 mr-2" />
        )}
        Dajem saglasnost za prenos
      </Button>
    </div>
  );
};

export default SellerTransferConsent;
