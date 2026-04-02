import { useApp } from '@/context/AppContext';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import StatusBadge from '@/components/StatusBadge';
import { MapPin, ArrowRight, Loader2, FileText } from 'lucide-react';

const SellerPropertiesList = () => {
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
        <h1 className="text-2xl font-display font-bold">Property Data Confirmation</h1>
        <p className="text-sm text-muted-foreground mt-1">Verify property details before signing.</p>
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
          {myCases.map(c => (
            <Link key={c.id} to={`/seller/property/${c.id}`}>
              <Card className="hover:border-primary/30 transition-colors cursor-pointer mb-2">
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <MapPin className="h-4 w-4 text-primary shrink-0" />
                    <div>
                      <p className="text-sm font-medium">{c.property.parcelNumber || 'No parcel'}</p>
                      <p className="text-xs text-muted-foreground">{c.property.address || 'No address'} · {c.property.size || '—'} m²</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge status={c.status} />
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default SellerPropertiesList;
