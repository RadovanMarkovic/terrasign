import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import StatusBadge from '@/components/StatusBadge';
import { ArrowLeft, FileText, MapPin, User, AlertTriangle } from 'lucide-react';
import { Loader2 } from 'lucide-react';

const SellerContractReview = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getCaseById, currentUser, casesLoading } = useApp();

  if (casesLoading) {
    return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  const c = getCaseById(id!);
  if (!c) return <div className="p-8 text-center text-muted-foreground">Predmet nije pronađen.</div>;

  const buyer = c.participants.find(p => p.role === 'buyer');

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <button onClick={() => navigate(-1)} className="text-xs text-muted-foreground hover:text-foreground mb-1 flex items-center gap-1">
          <ArrowLeft className="h-3 w-3" /> Nazad
        </button>
        <h1 className="text-2xl font-display font-bold">Pregled ugovora</h1>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-sm text-muted-foreground">{c.contractNumber}</span>
          <StatusBadge status={c.status} />
        </div>
      </div>

      {/* Contract Info */}
      <Card>
        <CardHeader><CardTitle className="text-sm flex items-center gap-2"><FileText className="h-4 w-4" />Podaci o ugovoru</CardTitle></CardHeader>
        <CardContent className="space-y-3 text-sm">
          <Row label="Broj ugovora" value={c.contractNumber} />
          <Row label="Datum" value={new Date(c.contractDate).toLocaleDateString('sr-RS')} />
          <Row label="Cena" value={`${c.price.toLocaleString()} ${c.currency}`} />
          <Row label="Način plaćanja" value={c.paymentMethod} />
          <Row label="Notar" value={c.notaryName} />
          <Row label="Clausula Intabulandi" value={c.clausulaIntabulandi ? '✓ Prisutna' : '✗ Nedostaje'} />
        </CardContent>
      </Card>

      {/* Property */}
      <Card>
        <CardHeader><CardTitle className="text-sm flex items-center gap-2"><MapPin className="h-4 w-4" />Nepokretnost</CardTitle></CardHeader>
        <CardContent className="space-y-3 text-sm">
          <Row label="Parcela" value={c.property.parcelNumber || '—'} />
          <Row label="Adresa" value={c.property.address || '—'} />
          <Row label="Površina" value={c.property.size || '—'} />
          <Row label="Tip" value={c.property.type} />
        </CardContent>
      </Card>

      {/* Participants */}
      <Card>
        <CardHeader><CardTitle className="text-sm flex items-center gap-2"><User className="h-4 w-4" />Učesnici</CardTitle></CardHeader>
        <CardContent className="space-y-3 text-sm">
          {c.participants.map(p => (
            <div key={p.id} className="flex justify-between items-center">
              <div>
                <span className="font-medium">{p.name}</span>
                <span className="text-muted-foreground ml-2 capitalize">({p.role === 'buyer' ? 'Kupac' : 'Prodavac'})</span>
              </div>
              <Badge variant={p.signed ? 'default' : 'outline'} className={p.signed ? 'bg-success/15 text-success border-0' : ''}>
                {p.signed ? 'Potpisano' : 'Čeka potpis'}
              </Badge>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Contract Text */}
      {c.contractText && (
        <Card>
          <CardHeader><CardTitle className="text-sm">Tekst ugovora</CardTitle></CardHeader>
          <CardContent>
            <div className="bg-muted/50 p-4 rounded-lg text-sm whitespace-pre-wrap max-h-96 overflow-y-auto font-mono text-xs leading-relaxed">
              {c.contractText}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Warning if clausula missing */}
      {c.additionalConsentRequired && !c.additionalConsentSigned && (
        <Card className="border-warning/30 bg-warning/5">
          <CardContent className="p-4 flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-warning mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-medium text-warning">Potrebna dodatna saglasnost</p>
              <p className="text-xs text-muted-foreground mt-1">
                Clausula Intabulandi nije pronađena u tekstu ugovora. Morate dati saglasnost za prenos prava pre potpisa.
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-3 border-warning/30 text-warning hover:bg-warning/10"
                onClick={() => navigate(`/seller/consent/${c.id}`)}
              >
                Dajte saglasnost
              </Button>
            </div>
          </CardContent>
        </Card>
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

export default SellerContractReview;
