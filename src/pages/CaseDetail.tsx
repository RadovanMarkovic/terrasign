import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import StatusBadge from '@/components/StatusBadge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import {
  CheckCircle2, XCircle, PenTool, Link2, ArrowRight,
  AlertTriangle, MapPin, User, Clock, Shield, Loader2, Info, ExternalLink,
} from 'lucide-react';
import { CaseStatus, ContractCase } from '@/types';
import { motion } from 'framer-motion';
import { useState, useMemo } from 'react';
import { toast } from 'sonner';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

const STATUS_FLOW: Record<string, { next: CaseStatus; label: string }[]> = {
  draft: [{ next: 'waiting_buyer', label: 'Send to Buyer' }],
  waiting_buyer: [{ next: 'waiting_seller', label: 'Send to Seller' }],
  waiting_seller: [{ next: 'ready_for_notary', label: 'Ready for Notary' }],
  ready_for_notary: [{ next: 'notarized', label: 'Notarize' }],
  notarized: [{ next: 'submitted_registry', label: 'Submit to Registry' }],
  submitted_registry: [
    { next: 'completed', label: 'Complete' },
    { next: 'rejected', label: 'Reject' },
  ],
};

interface ValidationIssue {
  message: string;
  severity: 'error' | 'warning';
  blocksStatus?: CaseStatus[];
}

function getCaseValidation(c: ContractCase): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  // Signature checks
  const buyerSigned = c.participants.filter(p => p.role === 'buyer').every(p => p.signed);
  const sellerSigned = c.participants.filter(p => p.role === 'seller').every(p => p.signed);

  if (!buyerSigned) {
    issues.push({
      message: 'Buyer has not signed the contract',
      severity: 'error',
      blocksStatus: ['notarized'],
    });
  }
  if (!sellerSigned) {
    issues.push({
      message: 'Seller has not signed the contract',
      severity: 'error',
      blocksStatus: ['notarized'],
    });
  }

  // Additional consent
  if (c.additionalConsentRequired && !c.additionalConsentSigned) {
    issues.push({
      message: 'Additional consent from Seller is required (Clausula Intabulandi missing)',
      severity: 'error',
      blocksStatus: ['notarized'],
    });
  }

  // Incomplete data warnings
  if (!c.property.address) {
    issues.push({ message: 'Property address is missing', severity: 'warning' });
  }
  if (!c.property.size) {
    issues.push({ message: 'Property size is missing', severity: 'warning' });
  }
  if (c.participants.some(p => !p.email)) {
    issues.push({ message: 'Some participants are missing email addresses', severity: 'warning' });
  }
  if (c.price <= 0) {
    issues.push({ message: 'Contract price is zero or invalid', severity: 'error', blocksStatus: ['waiting_buyer'] });
  }
  if (!c.property.parcelNumber) {
    issues.push({ message: 'Parcel number is missing', severity: 'error', blocksStatus: ['waiting_buyer'] });
  }

  // Blockchain check for submission
  if (c.status === 'notarized' && !c.blockchainRecord) {
    issues.push({ message: 'Document has not been verified on blockchain', severity: 'warning' });
  }

  return issues;
}

const CaseDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getCaseById, currentUser, updateCaseStatus, signCase, signAdditionalConsent, generateBlockchainRecord, casesLoading } = useApp();
  const [actionLoading, setActionLoading] = useState(false);

  const c = getCaseById(id!);

  const validation = useMemo(() => c ? getCaseValidation(c) : [], [c]);
  const validationErrors = validation.filter(v => v.severity === 'error');
  const validationWarnings = validation.filter(v => v.severity === 'warning');

  if (casesLoading) {
    return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  if (!c) return <div className="p-8 text-center text-muted-foreground">Case not found.</div>;

  const role = currentUser.role;
  const canAdvance = role === 'notary' || role === 'registry' || role === 'admin';
  const nextSteps = STATUS_FLOW[c.status] || [];
  const allSigned = c.participants.every(p => p.signed);
  const myParticipant = c.participants.find(p => p.email === currentUser.email || (p as any).userId === currentUser.id);
  const canSign = myParticipant && !myParticipant.signed;

  // Debug logging for participant matching
  console.log('[CaseDetail] Current User ID:', currentUser.id);
  console.log('[CaseDetail] Current User Email:', currentUser.email);
  console.log('[CaseDetail] Case Participant IDs:', c.participants.map(p => ({ name: p.name, email: p.email, id: p.id })));
  console.log('[CaseDetail] My Participant:', myParticipant ? { id: myParticipant.id, role: myParticipant.role, signed: myParticipant.signed } : 'NOT FOUND');
  console.log('[CaseDetail] Is Sign Button Visible:', !!canSign);
  const isSellerUser = myParticipant?.role === 'seller';
  const needsAdditionalConsent = c.additionalConsentRequired && !c.additionalConsentSigned;
  const canSignConsent = isSellerUser && needsAdditionalConsent;

  const isStatusBlocked = (targetStatus: CaseStatus) => {
    return validationErrors.some(e => e.blocksStatus?.includes(targetStatus));
  };

  const getBlockReasons = (targetStatus: CaseStatus) => {
    return validationErrors.filter(e => e.blocksStatus?.includes(targetStatus)).map(e => e.message);
  };

  const handleAction = async (fn: () => Promise<void>, msg: string) => {
    setActionLoading(true);
    try {
      await fn();
      toast.success(msg);
    } catch (err: any) {
      toast.error(err.message || 'Action failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleStatusChange = async (nextStatus: CaseStatus, label: string) => {
    const reasons = getBlockReasons(nextStatus);
    if (reasons.length > 0) {
      toast.error(`Cannot proceed: ${reasons[0]}`);
      return;
    }
    await handleAction(() => updateCaseStatus(c.id, nextStatus), `Status updated to ${label}`);
  };

  return (
    <TooltipProvider>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <button onClick={() => navigate(-1)} className="text-xs text-muted-foreground hover:text-foreground mb-1">← Back</button>
            <h1 className="text-2xl font-display font-bold">{c.contractNumber}</h1>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <StatusBadge status={c.status} />
              {!c.clausulaIntabulandi && (
                <Badge variant="outline" className="text-warning border-warning/30 text-xs">
                  <AlertTriangle className="h-3 w-3 mr-1" />Missing Clausula
                </Badge>
              )}
              {needsAdditionalConsent && (
                <Badge variant="outline" className="text-destructive border-destructive/30 text-xs">
                  <AlertTriangle className="h-3 w-3 mr-1" />Requires Additional Consent
                </Badge>
              )}
              {c.additionalConsentRequired && c.additionalConsentSigned && (
                <Badge variant="outline" className="text-success border-success/30 text-xs">
                  <CheckCircle2 className="h-3 w-3 mr-1" />Consent Signed
                </Badge>
              )}
            </div>
          </div>
          <div className="flex gap-2 flex-wrap justify-end">
            {canSign && (
              <Button
                disabled={actionLoading}
                onClick={() => handleAction(() => signCase(c.id, myParticipant!.id), 'Contract signed!')}
                className="bg-success hover:bg-success/90 text-success-foreground"
              >
                <PenTool className="h-4 w-4 mr-2" />Sign Contract
              </Button>
            )}
            {canSignConsent && (
              <Button
                disabled={actionLoading}
                onClick={() => handleAction(() => signAdditionalConsent(c.id), 'Additional consent signed!')}
                className="bg-warning hover:bg-warning/90 text-warning-foreground"
              >
                <PenTool className="h-4 w-4 mr-2" />Sign Additional Consent
              </Button>
            )}
            {!c.blockchainRecord && canAdvance && c.status === 'notarized' && (
              <Button variant="outline" disabled={actionLoading} onClick={() => handleAction(() => generateBlockchainRecord(c.id), 'Blockchain record created!')}>
                <Link2 className="h-4 w-4 mr-2" />Verify on Blockchain
              </Button>
            )}
            {canAdvance && nextSteps.map(ns => {
              const blocked = isStatusBlocked(ns.next);
              const reasons = getBlockReasons(ns.next);
              const btn = (
                <Button
                  key={ns.next}
                  variant={ns.next === 'rejected' ? 'destructive' : 'default'}
                  disabled={actionLoading || blocked}
                  onClick={() => handleStatusChange(ns.next, ns.label)}
                >
                  <ArrowRight className="h-4 w-4 mr-2" />{ns.label}
                </Button>
              );

              if (blocked && reasons.length > 0) {
                return (
                  <Tooltip key={ns.next}>
                    <TooltipTrigger asChild>
                      <span>{btn}</span>
                    </TooltipTrigger>
                    <TooltipContent side="bottom" className="max-w-xs">
                      <ul className="text-xs space-y-0.5">
                        {reasons.map((r, i) => <li key={i}>• {r}</li>)}
                      </ul>
                    </TooltipContent>
                  </Tooltip>
                );
              }
              return btn;
            })}
          </div>
        </div>

        {/* Validation Alerts */}
        {validationErrors.length > 0 && (
          <Card className="border-destructive/30 bg-destructive/5">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-destructive mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium text-sm text-destructive">Validation Issues</p>
                  <ul className="mt-1 space-y-0.5">
                    {validationErrors.map((e, i) => (
                      <li key={i} className="text-xs text-destructive/80">• {e.message}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
        {validationWarnings.length > 0 && (
          <Card className="border-warning/30 bg-warning/5">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <Info className="h-5 w-5 text-warning mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium text-sm text-warning">Warnings</p>
                  <ul className="mt-1 space-y-0.5">
                    {validationWarnings.map((w, i) => (
                      <li key={i} className="text-xs text-muted-foreground">• {w.message}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <Tabs defaultValue="details">
          <TabsList>
            <TabsTrigger value="details">Details</TabsTrigger>
            <TabsTrigger value="participants">Participants</TabsTrigger>
            <TabsTrigger value="signatures">Signatures</TabsTrigger>
            <TabsTrigger value="blockchain">Blockchain</TabsTrigger>
            <TabsTrigger value="audit">Audit Trail</TabsTrigger>
          </TabsList>

          <TabsContent value="details" className="mt-4">
            {needsAdditionalConsent && (
              <Card className="border-warning/30 bg-warning/5 mb-4">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="h-5 w-5 text-warning mt-0.5" />
                    <div>
                      <p className="font-medium text-sm text-warning">Additional Consent Required</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Clausula Intabulandi was not detected in the contract text. The Seller must sign an additional consent form
                        authorizing the registration of the property transfer before the case can be notarized.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
            {c.additionalConsentRequired && c.additionalConsentSigned && (
              <Card className="border-success/30 bg-success/5 mb-4">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-success mt-0.5" />
                    <div>
                      <p className="font-medium text-sm text-success">Additional Consent Signed</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        The Seller signed the additional consent on {c.additionalConsentSignedAt ? new Date(c.additionalConsentSignedAt).toLocaleString() : 'N/A'}.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader><CardTitle className="text-sm">Contract Info</CardTitle></CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <Row label="Contract #" value={c.contractNumber} />
                  <Row label="Date" value={new Date(c.contractDate).toLocaleDateString()} />
                  <Row label="Price" value={`${c.price.toLocaleString()} ${c.currency}`} />
                  <Row label="Payment" value={c.paymentMethod} />
                  <Row label="Notary" value={c.notaryName} />
                  <Row label="Clausula Intabulandi" value={c.clausulaIntabulandi ? '✓ Present' : '✗ Missing'} />
                </CardContent>
              </Card>
              <Card>
                <CardHeader><CardTitle className="text-sm flex items-center gap-2"><MapPin className="h-4 w-4" />Property</CardTitle></CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <Row label="Parcel" value={c.property.parcelNumber || '—'} warn={!c.property.parcelNumber} />
                  <Row label="Address" value={c.property.address || '—'} warn={!c.property.address} />
                  <Row label="Size" value={c.property.size || '—'} warn={!c.property.size} />
                  <Row label="Type" value={c.property.type} />
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="participants" className="mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {c.participants.map(p => (
                <motion.div key={p.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <Card>
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                            <User className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <p className="font-medium text-sm">{p.name}</p>
                            <p className="text-xs text-muted-foreground capitalize">{p.role}</p>
                            {p.email ? (
                              <p className="text-xs text-muted-foreground">{p.email}</p>
                            ) : (
                              <p className="text-xs text-warning flex items-center gap-1">
                                <AlertTriangle className="h-3 w-3" />No email
                              </p>
                            )}
                          </div>
                        </div>
                        {p.signed ? (
                          <Badge className="bg-success/15 text-success border-0"><CheckCircle2 className="h-3 w-3 mr-1" />Signed</Badge>
                        ) : (
                          <Badge variant="outline" className="text-muted-foreground"><XCircle className="h-3 w-3 mr-1" />Pending</Badge>
                        )}
                      </div>
                      {p.signedAt && (
                        <p className="text-xs text-muted-foreground mt-3 flex items-center gap-1">
                          <Clock className="h-3 w-3" />{new Date(p.signedAt).toLocaleString()}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="signatures" className="mt-4">
            <Card>
              <CardContent className="p-5">
                {c.signatures.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-6">No signatures yet.</p>
                ) : (
                  <div className="space-y-3">
                    {c.signatures.map((s, i) => (
                      <div key={i} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <PenTool className="h-4 w-4 text-success" />
                          <div>
                            <p className="text-sm font-medium">{s.participantName}</p>
                            <p className="text-xs text-muted-foreground capitalize">{s.role}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-mono text-muted-foreground">{s.hash.substring(0, 16)}...</p>
                          <p className="text-xs text-muted-foreground">{new Date(s.timestamp).toLocaleString()}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="blockchain" className="mt-4">
            <Card>
              <CardContent className="p-5">
                {c.blockchainRecord ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-success">
                      <Shield className="h-5 w-5" />
                      <span className="font-medium">Verified on Blockchain</span>
                    </div>
                    <div className="space-y-3 text-sm">
                      <Row label="Transaction Hash" value={c.blockchainRecord.transactionId} mono />
                      <Row label="Document Hash" value={c.blockchainRecord.hash} mono />
                      {c.blockchainRecord.blockNumber > 0 && (
                        <Row label="Block #" value={c.blockchainRecord.blockNumber.toString()} />
                      )}
                      <Row label="Network" value={c.blockchainRecord.network} />
                      <Row label="Timestamp" value={new Date(c.blockchainRecord.timestamp).toLocaleString()} />
                    </div>
                    {c.blockchainRecord.network?.includes('Solana') && (
                      <a
                        href={`https://solscan.io/tx/${c.blockchainRecord.transactionId}?cluster=devnet`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline font-medium"
                      >
                        <ExternalLink className="h-4 w-4" />View on Solscan
                      </a>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Link2 className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">Not yet verified on blockchain.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="audit" className="mt-4">
            <Card>
              <CardContent className="p-5">
                <div className="space-y-0">
                  {c.auditTrail.map((a, i) => (
                    <div key={a.id} className="flex gap-4 pb-4 last:pb-0">
                      <div className="flex flex-col items-center">
                        <div className="h-2 w-2 rounded-full bg-primary mt-2" />
                        {i < c.auditTrail.length - 1 && <div className="flex-1 w-px bg-border" />}
                      </div>
                      <div className="pb-4">
                        <p className="text-sm font-medium">{a.action}</p>
                        <p className="text-xs text-muted-foreground">{a.details}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {a.userName} · {new Date(a.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </TooltipProvider>
  );
};

const Row = ({ label, value, mono, warn }: { label: string; value: string; mono?: boolean; warn?: boolean }) => (
  <div className="flex justify-between">
    <span className="text-muted-foreground">{label}</span>
    <span className={`${mono ? 'font-mono text-xs break-all text-right max-w-[60%]' : 'font-medium'} ${warn ? 'text-warning' : ''}`}>{value}</span>
  </div>
);

export default CaseDetail;