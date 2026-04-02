import { useApp } from '@/context/AppContext';
import { Link } from 'react-router-dom';
import StatusBadge from '@/components/StatusBadge';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  CheckCircle2, Clock, PenTool, FileText, AlertTriangle, ArrowRight, ShieldAlert,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { ContractCase } from '@/types';

const SellerDashboard = () => {
  const { currentUser, cases } = useApp();

  const myCases = cases.filter(c =>
    c.participants.some(p => (p.email === currentUser.email || p.userId === currentUser.id) && p.role === 'seller')
  );

  const needsMySignature = myCases.filter(c => {
    const me = c.participants.find(p => p.email === currentUser.email || p.userId === currentUser.id);
    return me && !me.signed;
  });

  const needsConsent = myCases.filter(
    c => c.additionalConsentRequired && !c.additionalConsentSigned
  );

  const completed = myCases.filter(c => c.status === 'completed');
  const active = myCases.filter(c => !['completed', 'rejected'].includes(c.status));

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">
          Hello, {currentUser.name}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {myCases.length === 0
            ? 'You have no active contracts at the moment.'
            : `You have ${active.length} active contract${active.length !== 1 ? 's' : ''}.`}
        </p>
      </div>

      {/* Clausula Intabulandi Warnings */}
      {needsConsent.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-destructive" />
            Transfer Consent Required
          </h2>
          {needsConsent.map(c => (
            <Link key={`consent-${c.id}`} to={`/seller/consent/${c.id}`}>
              <Card className="border-destructive/30 bg-destructive/5 hover:bg-destructive/10 transition-colors cursor-pointer mb-2">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="shrink-0">
                    <ShieldAlert className="h-5 w-5 text-destructive" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">Irrevocable Consent Needed</p>
                    <p className="text-xs text-muted-foreground truncate">
                      Contract {c.contractNumber} contains a Clausula Intabulandi requiring your consent for Land Registry registration.
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0" />
                </CardContent>
              </Card>
            </Link>
          ))}
        </section>
      )}

      {/* Action Required - Signatures */}
      {needsMySignature.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider flex items-center gap-2">
            <PenTool className="h-4 w-4 text-warning" />
            Action Required
          </h2>
          {needsMySignature.map(c => (
            <Link key={`sign-${c.id}`} to={`/seller/sign/${c.id}`}>
              <Card className="border-warning/30 bg-warning/5 hover:bg-warning/10 transition-colors cursor-pointer mb-2">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="shrink-0">
                    <PenTool className="h-5 w-5 text-warning" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">Signature Needed</p>
                    <p className="text-xs text-muted-foreground truncate">
                      Contract {c.contractNumber} requires your signature.
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0" />
                </CardContent>
              </Card>
            </Link>
          ))}
        </section>
      )}

      {/* Active Contracts */}
      {active.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider flex items-center gap-2">
            <Clock className="h-4 w-4 text-primary" />
            My Properties
          </h2>
          <div className="space-y-2">
            {active.map((c, i) => {
              const buyer = c.participants.find(p => p.role === 'buyer');
              return (
                <motion.div
                  key={c.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link to={`/cases/${c.id}`}>
                    <Card className="hover:border-primary/30 transition-colors cursor-pointer">
                      <CardContent className="p-4 flex items-center justify-between">
                        <div className="space-y-1">
                          <p className="text-sm font-medium">{c.contractNumber}</p>
                          <p className="text-xs text-muted-foreground">{c.property.address || 'No address'}</p>
                          {buyer && (
                            <p className="text-xs text-muted-foreground">Buyer: {buyer.name}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-semibold">
                            {c.price.toLocaleString()} {c.currency}
                          </span>
                          <StatusBadge status={c.status} />
                          {c.additionalConsentRequired && !c.additionalConsentSigned && (
                            <Badge variant="outline" className="text-destructive border-destructive/30 text-xs">
                              <AlertTriangle className="h-3 w-3 mr-1" />Needs Action
                            </Badge>
                          )}
                          <ArrowRight className="h-4 w-4 text-muted-foreground" />
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </section>
      )}

      {/* Completed */}
      {completed.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-success" />
            Completed
          </h2>
          <div className="space-y-2">
            {completed.map(c => (
              <Link key={c.id} to={`/cases/${c.id}`}>
                <Card className="hover:border-primary/30 transition-colors cursor-pointer opacity-80">
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="space-y-1">
                      <p className="text-sm font-medium">{c.contractNumber}</p>
                      <p className="text-xs text-muted-foreground">{c.property.address || 'No address'}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-muted-foreground">
                        {c.price.toLocaleString()} {c.currency}
                      </span>
                      {c.blockchainRecord?.verified && (
                        <Badge variant="outline" className="text-success border-success/30 text-xs">Verified</Badge>
                      )}
                      <StatusBadge status={c.status} />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}

      {myCases.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center">
            <FileText className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No contracts assigned to you yet.</p>
            <p className="text-xs text-muted-foreground mt-1">You'll see your contracts here once a notary creates one for you.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default SellerDashboard;
