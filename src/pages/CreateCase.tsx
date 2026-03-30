import { useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { AlertTriangle, FileText, Upload, Info } from 'lucide-react';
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

interface ValidationError {
  field: string;
  message: string;
  severity: 'error' | 'warning';
}

const CreateCase = () => {
  const navigate = useNavigate();
  const { createCase } = useApp();
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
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

  const validation = useMemo((): ValidationError[] => {
    const errors: ValidationError[] = [];
    if (!form.contractNumber.trim()) errors.push({ field: 'contractNumber', message: 'Contract number is required', severity: 'error' });
    if (!form.price || parseFloat(form.price) <= 0) errors.push({ field: 'price', message: 'Price must be greater than zero', severity: 'error' });
    if (!form.parcelNumber.trim()) errors.push({ field: 'parcelNumber', message: 'Parcel number is required', severity: 'error' });
    if (!form.buyerName.trim()) errors.push({ field: 'buyerName', message: 'Buyer name is required', severity: 'error' });
    if (!form.sellerName.trim()) errors.push({ field: 'sellerName', message: 'Seller name is required', severity: 'error' });

    // Warnings for incomplete but non-blocking data
    if (!form.address.trim()) errors.push({ field: 'address', message: 'Property address is missing', severity: 'warning' });
    if (!form.size.trim()) errors.push({ field: 'size', message: 'Property size is missing', severity: 'warning' });
    if (!form.buyerEmail.trim()) errors.push({ field: 'buyerEmail', message: 'Buyer email is missing — they won\'t receive notifications', severity: 'warning' });
    if (!form.sellerEmail.trim()) errors.push({ field: 'sellerEmail', message: 'Seller email is missing — they won\'t receive notifications', severity: 'warning' });
    if (form.buyerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.buyerEmail)) errors.push({ field: 'buyerEmail', message: 'Buyer email format is invalid', severity: 'error' });
    if (form.sellerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.sellerEmail)) errors.push({ field: 'sellerEmail', message: 'Seller email format is invalid', severity: 'error' });
    if (!form.contractDate) errors.push({ field: 'contractDate', message: 'Contract date is required', severity: 'error' });
    if (!form.clausulaIntabulandi) errors.push({ field: 'clausula', message: 'Clausula Intabulandi is missing — additional seller consent will be required', severity: 'warning' });

    return errors;
  }, [form]);

  const errors = validation.filter(v => v.severity === 'error');
  const warnings = validation.filter(v => v.severity === 'warning');
  const fieldError = (field: string) => submitted ? errors.find(e => e.field === field)?.message : undefined;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);

    if (errors.length > 0) {
      toast.error(`Please fix ${errors.length} validation error${errors.length > 1 ? 's' : ''} before submitting`);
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

      {/* Validation Summary */}
      {submitted && errors.length > 0 && (
        <Card className="border-destructive/30 bg-destructive/5">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-destructive mt-0.5 shrink-0" />
              <div>
                <p className="font-medium text-sm text-destructive">Please fix the following errors</p>
                <ul className="mt-1 space-y-0.5">
                  {errors.map((err, i) => (
                    <li key={i} className="text-xs text-destructive/80">• {err.message}</li>
                  ))}
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {warnings.length > 0 && (
        <Card className="border-warning/30 bg-warning/5">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <Info className="h-5 w-5 text-warning mt-0.5 shrink-0" />
              <div>
                <p className="font-medium text-sm text-warning">Incomplete data warnings</p>
                <ul className="mt-1 space-y-0.5">
                  {warnings.map((w, i) => (
                    <li key={i} className="text-xs text-muted-foreground">• {w.message}</li>
                  ))}
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader><CardTitle className="text-sm">Contract Details</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Contract Number *" value={form.contractNumber} onChange={v => update('contractNumber', v)} placeholder="SV-2024-004" error={fieldError('contractNumber')} />
            <Field label="Date *" value={form.contractDate} onChange={v => update('contractDate', v)} type="date" error={fieldError('contractDate')} />
            <Field label="Price *" value={form.price} onChange={v => update('price', v)} type="number" placeholder="250000" error={fieldError('price')} />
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
            <Field label="Parcel Number *" value={form.parcelNumber} onChange={v => update('parcelNumber', v)} placeholder="1234/5" error={fieldError('parcelNumber')} />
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
              <Field label="Buyer Name *" value={form.buyerName} onChange={v => update('buyerName', v)} error={fieldError('buyerName')} />
              <Field label="Buyer Email" value={form.buyerEmail} onChange={v => update('buyerEmail', v)} type="email" error={fieldError('buyerEmail')} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Seller Name *" value={form.sellerName} onChange={v => update('sellerName', v)} error={fieldError('sellerName')} />
              <Field label="Seller Email" value={form.sellerEmail} onChange={v => update('sellerEmail', v)} type="email" error={fieldError('sellerEmail')} />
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

const Field = ({ label, value, onChange, type = 'text', placeholder, error }: {
  label: string; value: string; onChange: (v: string) => void; type?: string; placeholder?: string; error?: string;
}) => (
  <div className="space-y-2">
    <Label className="text-xs">{label}</Label>
    <Input
      type={type}
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      className={error ? 'border-destructive focus-visible:ring-destructive' : ''}
    />
    {error && <p className="text-xs text-destructive">{error}</p>}
  </div>
);

export default CreateCase;