import { useApp } from '@/context/AppContext';
import { Link } from 'react-router-dom';
import StatusBadge from '@/components/StatusBadge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  FileText, FolderPlus, CheckCircle2, Clock, AlertTriangle,
  Link2, ArrowRight, PenTool, Shield, XCircle, Inbox,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { ContractCase, CaseStatus, STATUS_LABELS } from '@/types';
import { useMemo } from 'react';

interface CaseIssue {
  caseData: ContractCase;
  issues: string[];
}

function getCaseIssues(c: ContractCase): string[] {
  const issues: string[] = [];
  const buyerSigned = c.participants.filter(p => p.role === 'buyer').every(p => p.signed);
  const sellerSigned = c.participants.filter(p => p.role === 'seller').every(p => p.signed);

  if (!buyerSigned) issues.push('Buyer has not signed');
  if (!sellerSigned) issues.push('Seller has not signed');
  if (c.additionalConsentRequired && !c.additionalConsentSigned) issues.push('Additional consent missing');
  if (!c.property.address) issues.push('Property address missing');
  if (!c.property.size) issues.push('Property size missing');
  if (!c.property.parcelNumber) issues.push('Parcel number missing');
  if (c.participants.some(p => !p.email)) issues.push('Participant email missing');
  if (c.price <= 0) issues.push('Invalid price');
  return issues;
}

const NotaryDashboard = () => {
  const { currentUser, cases } = useApp();

  const grouped = useMemo(() => {
    const groups: Record<string, ContractCase[]> = {};
    cases.forEach(c => {
      if (!groups[c.status]) groups[c.status] = [];
      groups[c.status].push(c);
    });
    return groups;
  }, [cases]);

  const readyForNotarization = useMemo(() =>
    cases.filter(c => {
      if (c.status !== 'ready_for_notary') return false;
      const allSigned = c.participants.every(p => p.signed);
      const consentOk = !c.additionalConsentRequired || c.additionalConsentSigned;
      return allSigned && consentOk;
    }),
  [cases]);

  const casesWithIssues = useMemo((): CaseIssue[] =>
    cases
      .filter(c => !['completed', 'rejected'].includes(c.status))
      .map(c => ({ caseData: c, issues: getCaseIssues(c) }))
      .filter(ci => ci.issues.length > 0),
  [cases]);

  const blockedCases = useMemo(() =>
    cases.filter(c => {
      if (c.status !== 'ready_for_notary') return false;
      const allSigned = c.participants.every(p => p.signed);
      const consentOk = !c.additionalConsentRequired || c.additionalConsentSigned;
      return !allSigned || !consentOk;
    }),
  [cases]);

  const stats = [
    { label: 'Total Cases', value: cases.length, icon: FileText, color: 'text-primary' },
    { label: 'Ready to Notarize', value: readyForNotarization.length, icon: CheckCircle2, color: 'text-success' },
    { label: 'Blocked', value: blockedCases.length, icon: XCircle, color: 'text-destructive' },
    { label: 'Issues Found', value: casesWithIssues.length, icon: AlertTriangle, color: 'text-warning' },
  ];

  const statusOrder: CaseStatus[] = [
    'draft', 'waiting_buyer', 'waiting_seller', 'ready_for_notary',
    'notarized', 'submitted_registry', 'completed', 'rejected',
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Notary Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">Welcome, {currentUser.name}</p>
        </div>
        <Link to="/cases/new">
          <Button><FolderPlus className="h-4 w-4 mr-2" />New Case</Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
            <Card>
              <CardContent className="flex items-center gap-4 p-5">
                <div className={`p-2.5 rounded-lg bg-muted ${s.color}`}>
                  <s.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{s.value}</p>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <Tabs defaultValue="ready" className="space-y-4">
        <TabsList className="grid grid-cols-4 w-full max-w-lg">
          <TabsTrigger value="ready" className="text-xs">
            Ready ({readyForNotarization.length})
          </TabsTrigger>
          <TabsTrigger value="issues" className="text-xs">
            Issues ({casesWithIssues.length})
          </TabsTrigger>
          <TabsTrigger value="by-status" className="text-xs">
            By Status
          </TabsTrigger>
          <TabsTrigger value="all" className="text-xs">
            All ({cases.length})
          </TabsTrigger>
        </TabsList>

        {/* Ready for Notarization */}
        <TabsContent value="ready">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-success" />
                Ready for Notarization
              </CardTitle>
            </CardHeader>
            <CardContent>
              {readyForNotarization.length === 0 ? (
                <div className="text-center py-8">
                  <Inbox className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No cases ready for notarization.</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Contract</TableHead>
                      <TableHead>Property</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Signatures</TableHead>
                      <TableHead>Clausula</TableHead>
                      <TableHead className="w-10"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {readyForNotarization.map(c => (
                      <TableRow key={c.id}>
                        <TableCell>
                          <Link to={`/cases/${c.id}`} className="font-medium text-primary hover:underline">{c.contractNumber}</Link>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">{c.property.address || '—'}</TableCell>
                        <TableCell className="font-medium">{c.price.toLocaleString()} {c.currency}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-success border-success/30 text-xs">
                            <CheckCircle2 className="h-3 w-3 mr-1" />All Signed
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {c.clausulaIntabulandi ? (
                            <Badge variant="outline" className="text-success border-success/30 text-xs">✓</Badge>
                          ) : (
                            <Badge variant="outline" className="text-warning border-warning/30 text-xs">Consent</Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <Link to={`/cases/${c.id}`}><ArrowRight className="h-4 w-4 text-muted-foreground" /></Link>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}

              {/* Blocked cases */}
              {blockedCases.length > 0 && (
                <div className="mt-6 pt-6 border-t border-border">
                  <h3 className="text-sm font-medium text-destructive flex items-center gap-2 mb-3">
                    <XCircle className="h-4 w-4" />
                    Blocked — Cannot Notarize ({blockedCases.length})
                  </h3>
                  <div className="space-y-2">
                    {blockedCases.map(c => {
                      const issues = getCaseIssues(c);
                      return (
                        <Link key={c.id} to={`/cases/${c.id}`}>
                          <div className="flex items-center justify-between p-3 rounded-lg bg-destructive/5 border border-destructive/20 hover:bg-destructive/10 transition-colors">
                            <div>
                              <p className="text-sm font-medium">{c.contractNumber}</p>
                              <p className="text-xs text-destructive/70 mt-0.5">{issues.join(' · ')}</p>
                            </div>
                            <ArrowRight className="h-4 w-4 text-muted-foreground" />
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Issues & Warnings */}
        <TabsContent value="issues">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-warning" />
                Cases with Issues
              </CardTitle>
            </CardHeader>
            <CardContent>
              {casesWithIssues.length === 0 ? (
                <div className="text-center py-8">
                  <CheckCircle2 className="h-8 w-8 text-success/40 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">All cases look good!</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {casesWithIssues.map(({ caseData: c, issues }) => (
                    <Link key={c.id} to={`/cases/${c.id}`}>
                      <div className="flex items-start justify-between p-4 rounded-lg border hover:bg-muted/50 transition-colors">
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-medium">{c.contractNumber}</p>
                            <StatusBadge status={c.status} />
                          </div>
                          <p className="text-xs text-muted-foreground">{c.property.address || 'No address'}</p>
                          <div className="flex flex-wrap gap-1.5 mt-1">
                            {issues.map((issue, i) => (
                              <Badge key={i} variant="outline" className="text-warning border-warning/30 text-[10px] px-1.5 py-0">
                                {issue}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <ArrowRight className="h-4 w-4 text-muted-foreground mt-1 shrink-0" />
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* By Status */}
        <TabsContent value="by-status">
          <div className="space-y-4">
            {statusOrder.map(status => {
              const group = grouped[status];
              if (!group || group.length === 0) return null;
              return (
                <Card key={status}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <StatusBadge status={status} />
                      <span className="text-muted-foreground font-normal">({group.length})</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="divide-y divide-border">
                      {group.map(c => (
                        <Link key={c.id} to={`/cases/${c.id}`} className="flex items-center justify-between py-2.5 hover:bg-muted/50 px-2 -mx-2 rounded transition-colors">
                          <div className="flex items-center gap-3">
                            <div>
                              <p className="text-sm font-medium">{c.contractNumber}</p>
                              <p className="text-xs text-muted-foreground">{c.property.address || 'No address'}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-medium">{c.price.toLocaleString()} {c.currency}</span>
                            {getCaseIssues(c).length > 0 && (
                              <AlertTriangle className="h-3.5 w-3.5 text-warning" />
                            )}
                            <ArrowRight className="h-4 w-4 text-muted-foreground" />
                          </div>
                        </Link>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        {/* All Cases Table */}
        <TabsContent value="all">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Contract</TableHead>
                    <TableHead>Property</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Signed</TableHead>
                    <TableHead>Issues</TableHead>
                    <TableHead className="w-10"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {cases.map(c => {
                    const issues = getCaseIssues(c);
                    const signedCount = c.participants.filter(p => p.signed).length;
                    return (
                      <TableRow key={c.id}>
                        <TableCell>
                          <Link to={`/cases/${c.id}`} className="font-medium text-primary hover:underline">{c.contractNumber}</Link>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground max-w-[200px] truncate">{c.property.address || '—'}</TableCell>
                        <TableCell className="font-medium">{c.price.toLocaleString()} {c.currency}</TableCell>
                        <TableCell><StatusBadge status={c.status} /></TableCell>
                        <TableCell>
                          <span className={`text-xs font-medium ${signedCount === c.participants.length ? 'text-success' : 'text-muted-foreground'}`}>
                            {signedCount}/{c.participants.length}
                          </span>
                        </TableCell>
                        <TableCell>
                          {issues.length > 0 ? (
                            <Badge variant="outline" className="text-warning border-warning/30 text-xs">{issues.length}</Badge>
                          ) : (
                            <CheckCircle2 className="h-4 w-4 text-success/50" />
                          )}
                        </TableCell>
                        <TableCell>
                          <Link to={`/cases/${c.id}`}><ArrowRight className="h-4 w-4 text-muted-foreground" /></Link>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default NotaryDashboard;