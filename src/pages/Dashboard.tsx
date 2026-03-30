import { useApp } from '@/context/AppContext';
import { Link } from 'react-router-dom';
import StatusBadge from '@/components/StatusBadge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, FolderPlus, AlertTriangle, CheckCircle2, Clock, Link2, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

const Dashboard = () => {
  const { currentUser, cases, casesLoading } = useApp();
  const role = currentUser.role;

  const myCases = role === 'admin' ? cases : role === 'notary'
    ? cases
    : role === 'registry'
    ? cases.filter(c => ['submitted_registry', 'completed', 'notarized'].includes(c.status))
    : cases.filter(c => c.participants.some(p => p.email === currentUser.email));

  const stats = [
    { label: 'Total Cases', value: myCases.length, icon: FileText, color: 'text-primary' },
    { label: 'Pending Action', value: myCases.filter(c => !['completed', 'rejected'].includes(c.status)).length, icon: Clock, color: 'text-warning' },
    { label: 'Completed', value: myCases.filter(c => c.status === 'completed').length, icon: CheckCircle2, color: 'text-success' },
    { label: 'Blockchain Verified', value: myCases.filter(c => c.blockchainRecord?.verified).length, icon: Link2, color: 'text-info' },
  ];

  const flaggedCases = myCases.filter(c => !c.clausulaIntabulandi && c.status !== 'draft');

  if (casesLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Welcome, {currentUser.name}</h1>
          <p className="text-sm text-muted-foreground capitalize">{role} Dashboard</p>
        </div>
        {role === 'notary' && (
          <Link to="/cases/new">
            <Button><FolderPlus className="h-4 w-4 mr-2" />New Case</Button>
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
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

      {flaggedCases.length > 0 && (
        <Card className="border-warning/30 bg-warning/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2 text-warning">
              <AlertTriangle className="h-4 w-4" />Missing Clausula Intabulandi
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-1">
              {flaggedCases.map(c => (
                <li key={c.id} className="text-sm">
                  <Link to={`/cases/${c.id}`} className="text-primary hover:underline">{c.contractNumber}</Link>
                  {' — '}{c.property.address}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recent Cases</CardTitle>
        </CardHeader>
        <CardContent>
          {myCases.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center">No cases found.</p>
          ) : (
            <div className="divide-y divide-border">
              {myCases.slice(0, 10).map(c => (
                <Link key={c.id} to={`/cases/${c.id}`} className="flex items-center justify-between py-3 hover:bg-muted/50 px-2 -mx-2 rounded transition-colors">
                  <div className="space-y-1">
                    <p className="text-sm font-medium">{c.contractNumber}</p>
                    <p className="text-xs text-muted-foreground">{c.property.address}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium">€{c.price.toLocaleString()}</span>
                    <StatusBadge status={c.status} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;
