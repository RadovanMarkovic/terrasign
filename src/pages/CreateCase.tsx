import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { AlertTriangle, FileText, Upload } from 'lucide-react';
import { toast } from 'sonner';

const CLAUSULA_PATTERNS = [
  /clausula\s+intabulandi/i,
  /klauzula\s+intabulandi/i,
  /intabulandi/i,
  /clause\s+of\s+registration/i,
  /consent\s+to\s+registration/i,
  /dozvola\s+za\s+uknjižbu/i,
  /uknjižba/i,
];

const CreateCase = () => {
  const navigate = useNavigate();
  const { createCase } = useApp();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    contractNumber: '',
    contractDate: new Date().toISOString().split('T')[0],
    price: '',
    currency: 'EUR',
    paymentMethod: 'Bank Transfer',
    parcelNumber: '',
    address: '',
    size: '',
    propertyType: 'apartment',
    buyerName: '',
    buyerEmail: '',
    sellerName: '',
    sellerEmail: '',
    clausulaIntabulandi: true,
    contractText: '',
  });

  const [clausulaDetected, setClausulaDetected] = useState<boolean | null>(null);

  const detectClausula = useCallback((text: string) => {
    if (!text.trim()) {
      setClausulaDetected(null);
      return;
    }
    const found = CLAUSULA_PATTERNS.some(pattern => pattern.test(text));
    setClausulaDetected(found);
    update('clausulaIntabulandi', found);
  }, []);

  const update = (key: string, value: string | boolean) => setForm(prev => ({ ...prev, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.contractNumber || !form.price || !form.parcelNumber || !form.buyerName || !form.sellerName) {
      toast.error('Please fill in all required fields');
      return;
    }
    setLoading(true);
    try {
      const newCase = await createCase({
        contractNumber: form.contractNumber,
        contractDate: form.contractDate,
        price: parseFloat(form.price),
        currency: form.currency,
        paymentMethod: form.paymentMethod,
        clausulaIntabulandi: form.clausulaIntabulandi,
        contractText: form.contractText || undefined,
        property: {
          parcelNumber: form.parcelNumber,
          address: form.address,
          size: form.size,
          type: form.propertyType,
        },
        participants: [
          { name: form.buyerName, email: form.buyerEmail, role: 'buyer' },
          { name: form.sellerName, email: form.sellerEmail, role: 'seller' },
        ],
      });
      toast.success('Case created successfully');
      navigate(`/cases/${newCase.id}`);
    } catch (err: any) {
      toast.error(err.message || 'Failed to create case');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-display font-bold">Create New Case</h1>
      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader><CardTitle className="text-sm">Contract Details</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Contract Number *" value={form.contractNumber} onChange={v => update('contractNumber', v)} placeholder="SV-2024-004" />
            <Field label="Date" value={form.contractDate} onChange={v => update('contractDate', v)} type="date" />
            <Field label="Price *" value={form.price} onChange={v => update('price', v)} type="number" placeholder="250000" />
            <div className="space-y-2">
              <Label className="text-xs">Currency</Label>
              <Select value={form.currency} onValueChange={v => update('currency', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="EUR">EUR</SelectItem>
                  <SelectItem value="USD">USD</SelectItem>
                  <SelectItem value="GBP">GBP</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-xs">Payment Method</Label>
              <Select value={form.paymentMethod} onValueChange={v => update('paymentMethod', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                  <SelectItem value="Mortgage">Mortgage</SelectItem>
                  <SelectItem value="Cash">Cash</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-3 pt-6">
              <Switch checked={form.clausulaIntabulandi} onCheckedChange={v => update('clausulaIntabulandi', v)} />
              <Label className="text-xs">Clausula Intabulandi</Label>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <FileText className="h-4 w-4" />Contract Text Analysis
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="text-xs">Paste contract text to auto-detect Clausula Intabulandi</Label>
              <Textarea
                value={form.contractText}
                onChange={e => {
                  update('contractText', e.target.value);
                  detectClausula(e.target.value);
                }}
                placeholder="Paste the full contract text here..."
                className="min-h-[120px] font-mono text-xs"
              />
              <div className="flex items-center gap-2">
                <label htmlFor="contract-file-upload">
                  <Button type="button" variant="outline" size="sm" asChild>
                    <span><Upload className="h-3 w-3 mr-1" />Upload .txt file</span>
                  </Button>
                </label>
                <input
                  id="contract-file-upload"
                  type="file"
                  accept=".txt,.doc,.docx,.pdf"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
                      const text = await file.text();
                      update('contractText', text);
                      detectClausula(text);
                    } else {
                      toast.error('Only .txt files can be analyzed directly. For other formats, please paste the text.');
                    }
                  }}
                />
              </div>
            </div>
            {clausulaDetected !== null && (
              <div className={`p-3 rounded-lg border ${clausulaDetected ? 'bg-success/10 border-success/30' : 'bg-warning/10 border-warning/30'}`}>
                {clausulaDetected ? (
                  <p className="text-sm text-success flex items-center gap-2">
                    ✓ Clausula Intabulandi detected in contract text
                  </p>
                ) : (
                  <div className="space-y-1">
                    <p className="text-sm text-warning flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4" />
                      Clausula Intabulandi NOT found in contract text
                    </p>
                    <p className="text-xs text-muted-foreground">
                      This case will be flagged as "Requires Additional Consent". The Seller will need to sign an additional consent form.
                    </p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-sm">Property</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Parcel Number *" value={form.parcelNumber} onChange={v => update('parcelNumber', v)} placeholder="1234/5" />
            <Field label="Address" value={form.address} onChange={v => update('address', v)} placeholder="Street, City" />
            <Field label="Size" value={form.size} onChange={v => update('size', v)} placeholder="85 m²" />
            <div className="space-y-2">
              <Label className="text-xs">Type</Label>
              <Select value={form.propertyType} onValueChange={v => update('propertyType', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {[
                    { value: 'apartment', label: 'Apartment' },
                    { value: 'house', label: 'House' },
                    { value: 'studio', label: 'Studio' },
                    { value: 'land', label: 'Land' },
                    { value: 'commercial', label: 'Commercial' },
                  ].map(t => (
                    <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-sm">Participants</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Buyer Name *" value={form.buyerName} onChange={v => update('buyerName', v)} />
              <Field label="Buyer Email" value={form.buyerEmail} onChange={v => update('buyerEmail', v)} type="email" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Seller Name *" value={form.sellerName} onChange={v => update('sellerName', v)} />
              <Field label="Seller Email" value={form.sellerEmail} onChange={v => update('sellerEmail', v)} type="email" />
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
          <Button type="submit" disabled={loading}>{loading ? 'Creating...' : 'Create Case'}</Button>
        </div>
      </form>
    </div>
  );
};

const Field = ({ label, value, onChange, type = 'text', placeholder }: {
  label: string; value: string; onChange: (v: string) => void; type?: string; placeholder?: string;
}) => (
  <div className="space-y-2">
    <Label className="text-xs">{label}</Label>
    <Input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} />
  </div>
);

export default CreateCase;
