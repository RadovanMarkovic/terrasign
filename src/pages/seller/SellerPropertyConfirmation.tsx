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
  if (!c) return <div className="p-8 text-center text-muted-foreground">Case not found.</div>;

  const allConfirmed = confirmed.parcel && confirmed.size && confirmed.address;

  const handleConfirm = async () => {
    setSubmitting(true);
    try {
      await addAuditEntry(
        c.id,
        'Property Data Confirmed',
        `Seller confirmed property data: parcel ${c.property.parcelNumber}, address ${c.property.address}, size ${c.property.size}`
      );
      toast.success('Property data has been confirmed.');
      navigate(`/cases/${c.id}`);
    } catch {
      toast.error('Error confirming property data.');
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
        <h1 className="text-2xl font-display font-bold">Property Data Confirmation</h1>
        <p className="text-sm text-muted-foreground mt-1">{c.contractNumber}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <MapPin className="h-4 w-4" /> Property Details
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Parcel Number</span>
              <span className="font-medium">{c.property.parcelNumber || '—'}</span>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="parcel"
                checked={confirmed.parcel}
                onCheckedChange={(v) => setConfirmed(p => ({ ...p, parcel: !!v }))}
              />
              <label htmlFor="parcel" className="text-xs text-muted-foreground cursor-pointer">
                I confirm the parcel number is correct
              </label>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Address</span>
              <span className="font-medium">{c.property.address || '—'}</span>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="address"
                checked={confirmed.address}
                onCheckedChange={(v) => setConfirmed(p => ({ ...p, address: !!v }))}
              />
              <label htmlFor="address" className="text-xs text-muted-foreground cursor-pointer">
                I confirm the address is correct
              </label>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Size (m²)</span>
              <span className="font-medium">{c.property.size || '—'}</span>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="size"
                checked={confirmed.size}
                onCheckedChange={(v) => setConfirmed(p => ({ ...p, size: !!v }))}
              />
              <label htmlFor="size" className="text-xs text-muted-foreground cursor-pointer">
                I confirm the size is correct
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
        Confirm Property Data
      </Button>
    </div>
  );
};

export default SellerPropertyConfirmation;
