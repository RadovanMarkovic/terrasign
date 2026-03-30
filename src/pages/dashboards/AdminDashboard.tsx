import { useApp } from '@/context/AppContext';
import { Link } from 'react-router-dom';
import StatusBadge from '@/components/StatusBadge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  FileText, Users, CheckCircle2, Clock, AlertTriangle,
  Link2, FolderPlus, Shield, ArrowRight,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { CaseStatus, STATUS_LABELS } from '@/types';

const AdminDashboard = () => {
  const { currentUser, cases } = useApp();

  const statusCounts = cases.reduce((acc, c) => {
    acc[c.status] = (acc[c.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const flagged = cases.filter(c => !c.clausulaIntabulandi && c.status !== 'draft');
  const withIssues = cases.filter(c =>
    !c.property.address || !c.property.size ||
    c.participants.some(p => !p.email)
  );

  const stats = [
    { label: 'Total Cases', value: cases.length, icon: FileText, color: 'text-primary' },
    { label: 'Active', value: cases.filter(c => !['completed', 'rejected'].includes(c.status)).length, icon: Clock, color: 'text-warning' },
    { label: 'Completed', value: cases.filter(c => c.status === 'completed').length, icon: CheckCircle2, color: 'text-success' },
    { label: 'Blockchain Verified', value: cases.filter(c => c.blockchainRecord?.verified).length, icon: Link2, color: 'text-info' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Admin Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">System overview</p>
        </div>
        <div className="flex gap-2">
          <Link to="/users"><Button variant="outline"><Users className="h-4 w-4 mr-2" />Manage Users</Button></Link>
          <Link to="/cases/new"><Button><FolderPlus className="h-4 w-4 mr-2" />New Case</Button></Link>
        </div>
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

      {/* Status Distribution */}
      <Card>
        <CardHeader><CardTitle className="text-base">Status Distribution</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {Object.entries(STATUS_LABELS).map(([status, label]) => (
              <div key={status} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <StatusBadge status={status as CaseStatus} />
                <span className="text-lg font-bold">{statusCounts[status] || 0}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Issues */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {flagged.length > 0 && (
          <Card className="border-warning/30">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2 text-warning">
                <AlertTriangle className="h-4 w-4" />Missing Clausula ({flagged.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-1.5">
                {flagged.slice(0, 5).map(c => (
                  <li key={c.id} className="text-sm flex items-center justify-between">
                    <Link to={`/cases/${c.id}`} className="text-primary hover:underline">{c.contractNumber}</Link>
                    <StatusBadge status={c.status} />
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}
        {withIssues.length > 0 && (
          <Card className="border-info/30">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2 text-info">
                <Shield className="h-4 w-4" />Incomplete Data ({withIssues.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-1.5">
                {withIssues.slice(0, 5).map(c => (
                  <li key={c.id} className="text-sm flex items-center justify-between">
                    <Link to={`/cases/${c.id}`} className="text-primary hover:underline">{c.contractNumber}</Link>
                    <span className="text-xs text-muted-foreground">
                      {[!c.property.address && 'address', !c.property.size && 'size', c.participants.some(p => !p.email) && 'email'].filter(Boolean).join(', ')} missing
                    </span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Recent Cases */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">All Cases</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Contract</TableHead>
                <TableHead>Property</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Notary</TableHead>
                <TableHead className="w-10"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cases.slice(0, 15).map(c => (
                <TableRow key={c.id}>
                  <TableCell>
                    <Link to={`/cases/${c.id}`} className="font-medium text-primary hover:underline">{c.contractNumber}</Link>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{c.property.address || '—'}</TableCell>
                  <TableCell className="font-medium">{c.price.toLocaleString()} {c.currency}</TableCell>
                  <TableCell><StatusBadge status={c.status} /></TableCell>
                  <TableCell className="text-sm text-muted-foreground">{c.notaryName}</TableCell>
                  <TableCell><Link to={`/cases/${c.id}`}><ArrowRight className="h-4 w-4 text-muted-foreground" /></Link></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminDashboard;