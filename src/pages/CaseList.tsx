import { useApp } from '@/context/AppContext';
import { Link } from 'react-router-dom';
import StatusBadge from '@/components/StatusBadge';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

const CaseList = () => {
  const { cases, casesLoading } = useApp();

  if (casesLoading) {
    return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-display font-bold">All Cases</h1>
      <Card>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="text-left p-3 font-medium text-muted-foreground">Contract #</th>
                <th className="text-left p-3 font-medium text-muted-foreground">Property</th>
                <th className="text-left p-3 font-medium text-muted-foreground">Price</th>
                <th className="text-left p-3 font-medium text-muted-foreground">Status</th>
                <th className="text-left p-3 font-medium text-muted-foreground">Date</th>
              </tr>
            </thead>
            <tbody>
              {cases.length === 0 ? (
                <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">No cases found.</td></tr>
              ) : (
                cases.map(c => (
                  <tr key={c.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-3"><Link to={`/cases/${c.id}`} className="text-primary hover:underline font-medium">{c.contractNumber}</Link></td>
                    <td className="p-3 text-muted-foreground">{c.property.address}</td>
                    <td className="p-3 font-medium">€{c.price.toLocaleString()}</td>
                    <td className="p-3"><StatusBadge status={c.status} /></td>
                    <td className="p-3 text-muted-foreground">{new Date(c.contractDate).toLocaleDateString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
};

export default CaseList;
