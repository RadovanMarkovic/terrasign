import { useApp } from '@/context/AppContext';
import { Link } from 'react-router-dom';
import StatusBadge from '@/components/StatusBadge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { FileText, CheckCircle2, Clock, Inbox, Shield, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

const RegistryDashboard = () => {
  const { currentUser, cases } = useApp();

  const relevant = cases.filter(c =>
    ['submitted_registry', 'completed', 'notarized'].includes(c.status)
  );

  const pendingReview = relevant.filter(c => c.status === 'submitted_registry');
  const completed = relevant.filter(c => c.status === 'completed');
  const notarized = relevant.filter(c => c.status === 'notarized');

  const stats = [
    { label: 'Pending Review', value: pendingReview.length, icon: Inbox, color: 'text-warning' },
    { label: 'Notarized', value: notarized.length, icon: Clock, color: 'text-info' },
    { label: 'Registered', value: completed.length, icon: CheckCircle2, color: 'text-success' },
    { label: 'Verified', value: relevant.filter(c => c.blockchainRecord?.verified).length, icon: Shield, color: 'text-primary' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">Registry Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">Welcome, {currentUser.name}</p>
      </div>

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

      {/* Pending Review Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Inbox className="h-4 w-4 text-warning" />
            Pending Review ({pendingReview.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {pendingReview.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">No cases pending review.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Contract</TableHead>
                  <TableHead>Property</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Blockchain</TableHead>
                  <TableHead className="w-10"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pendingReview.map(c => (
                  <TableRow key={c.id} className="cursor-pointer hover:bg-muted/50">
                    <TableCell>
                      <Link to={`/cases/${c.id}`} className="font-medium text-primary hover:underline">{c.contractNumber}</Link>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{c.property.address || '—'}</TableCell>
                    <TableCell className="font-medium">{c.price.toLocaleString()} {c.currency}</TableCell>
                    <TableCell>
                      {c.blockchainRecord?.verified ? (
                        <Badge variant="outline" className="text-success border-success/30 text-xs">Verified</Badge>
                      ) : (
                        <Badge variant="outline" className="text-muted-foreground text-xs">Unverified</Badge>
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
        </CardContent>
      </Card>

      {/* Recently Registered */}
      {completed.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-success" />
              Recently Registered
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="divide-y divide-border">
              {completed.slice(0, 5).map(c => (
                <Link key={c.id} to={`/cases/${c.id}`} className="flex items-center justify-between py-3 hover:bg-muted/50 px-2 -mx-2 rounded transition-colors">
                  <div className="space-y-1">
                    <p className="text-sm font-medium">{c.contractNumber}</p>
                    <p className="text-xs text-muted-foreground">{c.property.address}</p>
                  </div>
                  <StatusBadge status={c.status} />
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default RegistryDashboard;