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
    c.participants.some(p => p.email === currentUser.email && p.role === 'seller')
  );

  const needsMySignature = myCases.filter(c => {
    const me = c.participants.find(p => p.email === currentUser.email);
    return me && !me.signed;
  });

  const needsConsent = myCases.filter(
    c => c.additionalConsentRequired && !c.additionalConsentSigned
  );

  const needsPropertyConfirmation = myCases.filter(
    c => c.status === 'draft' || c.status === 'waiting_seller'
  );

  const completed = myCases.filter(c => c.status === 'completed');
  const active = myCases.filter(c => !['completed', 'rejected'].includes(c.status));

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      {/* Greeting */}
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">
          Zdravo, {currentUser.name}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {myCases.length === 0
            ? 'Nemate aktivnih ugovora trenutno.'
            : `Imate ${active.length} aktivan${active.length !== 1 ? 'ih' : ''} ugovor${active.length !== 1 ? 'a' : ''}.`}
        </p>
      </div>

      {/* Clausula Intabulandi Warnings */}
      {needsConsent.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-destructive" />
            Saglasnost za prenos prava
          </h2>
          {needsConsent.map(c => (
            <Link key={`consent-${c.id}`} to={`/seller/consent/${c.id}`}>
              <Card className="border-destructive/30 bg-destructive/5 hover:bg-destructive/10 transition-colors cursor-pointer mb-2">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="shrink-0">
                    <ShieldAlert className="h-5 w-5 text-destructive" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">Potrebna saglasnost za prenos</p>
                    <p className="text-xs text-muted-foreground truncate">
                      Ugovor {c.contractNumber} zahteva vašu saglasnost za upis u katastar.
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
            Potrebna akcija
          </h2>
          {needsMySignature.map(c => (
            <Link key={`sign-${c.id}`} to={`/seller/sign/${c.id}`}>
              <Card className="border-warning/30 bg-warning/5 hover:bg-warning/10 transition-colors cursor-pointer mb-2">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="shrink-0">
                    <PenTool className="h-5 w-5 text-warning" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">Potreban potpis</p>
                    <p className="text-xs text-muted-foreground truncate">
                      Ugovor {c.contractNumber} zahteva vaš potpis.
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
            Moji predmeti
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
                          <p className="text-xs text-muted-foreground">{c.property.address || 'Nema adrese'}</p>
                          {buyer && (
                            <p className="text-xs text-muted-foreground">Kupac: {buyer.name}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-semibold">
                            {c.price.toLocaleString()} {c.currency}
                          </span>
                          <StatusBadge status={c.status} />
                          {c.additionalConsentRequired && !c.additionalConsentSigned && (
                            <Badge variant="outline" className="text-destructive border-destructive/30 text-xs">
                              <AlertTriangle className="h-3 w-3 mr-1" />Clausula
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
            Završeni
          </h2>
          <div className="space-y-2">
            {completed.map(c => (
              <Link key={c.id} to={`/cases/${c.id}`}>
                <Card className="hover:border-primary/30 transition-colors cursor-pointer opacity-80">
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="space-y-1">
                      <p className="text-sm font-medium">{c.contractNumber}</p>
                      <p className="text-xs text-muted-foreground">{c.property.address || 'Nema adrese'}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-muted-foreground">
                        {c.price.toLocaleString()} {c.currency}
                      </span>
                      {c.blockchainRecord?.verified && (
                        <Badge variant="outline" className="text-success border-success/30 text-xs">Verifikovano</Badge>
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
            <p className="text-sm text-muted-foreground">Nemate dodeljene ugovore.</p>
            <p className="text-xs text-muted-foreground mt-1">Ovde ćete videti vaše ugovore kada ih notar kreira.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default SellerDashboard;
