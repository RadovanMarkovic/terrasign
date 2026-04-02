import { useApp } from '@/context/AppContext';
import { Link } from 'react-router-dom';
import StatusBadge from '@/components/StatusBadge';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  CheckCircle2, Clock, PenTool, FileText, AlertTriangle, ArrowRight,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { ContractCase } from '@/types';

const BuyerSellerDashboard = () => {
  const { currentUser, cases } = useApp();
  const role = currentUser.role as 'buyer' | 'seller';

  const myCases = cases.filter(c =>
    c.participants.some(p => p.email === currentUser.email || p.userId === currentUser.id)
  );

  const needsMySignature = myCases.filter(c => {
    const me = c.participants.find(p => p.email === currentUser.email || p.userId === currentUser.id);
    return me && !me.signed;
  });

  const needsConsent = role === 'seller'
    ? myCases.filter(c => c.additionalConsentRequired && !c.additionalConsentSigned)
    : [];

  const completed = myCases.filter(c => c.status === 'completed');
  const active = myCases.filter(c => !['completed', 'rejected'].includes(c.status));

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      {/* Greeting */}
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

      {/* Action Required */}
      {(needsMySignature.length > 0 || needsConsent.length > 0) && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider flex items-center gap-2">
            <PenTool className="h-4 w-4 text-warning" />
            Action Required
          </h2>
          {needsMySignature.map(c => (
            <ActionCard
              key={`sign-${c.id}`}
              caseData={c}
              icon={<PenTool className="h-5 w-5 text-warning" />}
              title="Signature needed"
              description={`Contract ${c.contractNumber} requires your signature.`}
            />
          ))}
          {needsConsent.map(c => (
            <ActionCard
              key={`consent-${c.id}`}
              caseData={c}
              icon={<AlertTriangle className="h-5 w-5 text-destructive" />}
              title="Additional consent required"
              description={`Contract ${c.contractNumber} requires your additional consent for registration.`}
            />
          ))}
        </section>
      )}

      {/* Active Cases */}
      {active.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider flex items-center gap-2">
            <Clock className="h-4 w-4 text-primary" />
            Active Contracts
          </h2>
          <div className="space-y-2">
            {active.map((c, i) => (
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
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-semibold">
                          {c.price.toLocaleString()} {c.currency}
                        </span>
                        <StatusBadge status={c.status} />
                        <ArrowRight className="h-4 w-4 text-muted-foreground" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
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

const ActionCard = ({ caseData, icon, title, description }: {
  caseData: ContractCase;
  icon: React.ReactNode;
  title: string;
  description: string;
}) => (
  <Link to={`/cases/${caseData.id}`}>
    <Card className="border-warning/30 bg-warning/5 hover:bg-warning/10 transition-colors cursor-pointer">
      <CardContent className="p-4 flex items-center gap-4">
        <div className="shrink-0">{icon}</div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium">{title}</p>
          <p className="text-xs text-muted-foreground truncate">{description}</p>
        </div>
        <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0" />
      </CardContent>
    </Card>
  </Link>
);

export default BuyerSellerDashboard;