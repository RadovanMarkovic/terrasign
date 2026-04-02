import { useApp } from '@/context/AppContext';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ShieldAlert, CheckCircle2, ArrowRight, Loader2, FileText } from 'lucide-react';

const SellerConsentsList = () => {
  const { currentUser, cases, casesLoading } = useApp();

  if (casesLoading) {
    return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  const myCases = cases.filter(c =>
    c.participants.some(p => (p.email === currentUser.email || p.userId === currentUser.id) && p.role === 'seller')
  );

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold">Transfer Consent</h1>
        <p className="text-sm text-muted-foreground mt-1">Manage Clausula Intabulandi consents.</p>
      </div>

      {myCases.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center">
            <FileText className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No contracts assigned to you.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {myCases.map(c => {
            const needsConsent = c.additionalConsentRequired && !c.additionalConsentSigned;
            const hasConsent = c.additionalConsentRequired && c.additionalConsentSigned;
            const noConsentNeeded = !c.additionalConsentRequired;

            return (
              <Link key={c.id} to={`/seller/consent/${c.id}`}>
                <Card className={`hover:border-primary/30 transition-colors cursor-pointer mb-2 ${needsConsent ? 'border-warning/30' : ''}`}>
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {needsConsent ? (
                        <ShieldAlert className="h-4 w-4 text-warning shrink-0" />
                      ) : (
                        <CheckCircle2 className="h-4 w-4 text-success shrink-0" />
                      )}
                      <div>
                        <p className="text-sm font-medium">{c.contractNumber}</p>
                        <p className="text-xs text-muted-foreground">{c.property.address || 'No address'}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {needsConsent && (
                        <Badge variant="outline" className="text-warning border-warning/30 text-xs">Needs Action</Badge>
                      )}
                      {hasConsent && (
                        <Badge variant="outline" className="text-success border-success/30 text-xs">Signed</Badge>
                      )}
                      {noConsentNeeded && (
                        <Badge variant="outline" className="text-muted-foreground text-xs">Not Required</Badge>
                      )}
                      <ArrowRight className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default SellerConsentsList;
