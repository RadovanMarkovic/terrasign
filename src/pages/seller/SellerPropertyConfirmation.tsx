import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { ArrowLeft, MapPin, CheckCircle2, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

const SellerPropertyConfirmation = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getCaseById, addAuditEntry, casesLoading } = useApp();
  const [confirmed, setConfirmed] = useState({ parcel: false, size: false, address: false });
  const [submitting, setSubmitting] = useState(false);

  if (casesLoading) {
    return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  const c = getCaseById(id!);
  if (!c) return <div className="p-8 text-center text-muted-foreground">Predmet nije pronađen.</div>;

  const allConfirmed = confirmed.parcel && confirmed.size && confirmed.address;

  const handleConfirm = async () => {
    setSubmitting(true);
    try {
      await addAuditEntry(
        c.id,
        'Property Data Confirmed',
        `Seller confirmed property data: parcel ${c.property.parcelNumber}, address ${c.property.address}, size ${c.property.size}`
      );
      toast.success('Podaci o nepokretnosti su potvrđeni.');
      navigate(`/cases/${c.id}`);
    } catch {
      toast.error('Greška pri potvrđivanju podataka.');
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
        <h1 className="text-2xl font-display font-bold">Potvrda podataka o nepokretnosti</h1>
        <p className="text-sm text-muted-foreground mt-1">{c.contractNumber}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <MapPin className="h-4 w-4" /> Podaci o nepokretnosti
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {/* Parcel */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Broj parcele</span>
              <span className="font-medium">{c.property.parcelNumber || '—'}</span>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="parcel"
                checked={confirmed.parcel}
                onCheckedChange={(v) => setConfirmed(p => ({ ...p, parcel: !!v }))}
              />
              <label htmlFor="parcel" className="text-xs text-muted-foreground cursor-pointer">
                Potvrđujem da je broj parcele tačan
              </label>
            </div>
          </div>

          {/* Address */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Adresa</span>
              <span className="font-medium">{c.property.address || '—'}</span>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="address"
                checked={confirmed.address}
                onCheckedChange={(v) => setConfirmed(p => ({ ...p, address: !!v }))}
              />
              <label htmlFor="address" className="text-xs text-muted-foreground cursor-pointer">
                Potvrđujem da je adresa tačna
              </label>
            </div>
          </div>

          {/* Size */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Površina (m²)</span>
              <span className="font-medium">{c.property.size || '—'}</span>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="size"
                checked={confirmed.size}
                onCheckedChange={(v) => setConfirmed(p => ({ ...p, size: !!v }))}
              />
              <label htmlFor="size" className="text-xs text-muted-foreground cursor-pointer">
                Potvrđujem da je površina tačna
              </label>
            </div>
          </div>
        </CardContent>
      </Card>

      <Button
        className="w-full"
        disabled={!allConfirmed || submitting}
        onClick={handleConfirm}
      >
        {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <CheckCircle2 className="h-4 w-4 mr-2" />}
        Potvrdi podatke
      </Button>
    </div>
  );
};

export default SellerPropertyConfirmation;
