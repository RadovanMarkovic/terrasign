import { useApp } from '@/context/AppContext';
import { Link } from 'react-router-dom';
import StatusBadge from '@/components/StatusBadge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { FileText, CheckCircle2, Clock, Inbox, Shield, ArrowRight, XCircle, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';

const RegistryDashboard = () => {
  const { currentUser, cases } = useApp();

  // Only show cases that have reached the registry stage or beyond
  const relevant = cases.filter(c =>
    ['submitted_registry', 'completed', 'rejected'].includes(c.status)
  );

  const pendingReview = relevant.filter(c => c.status === 'submitted_registry');
  const completed = relevant.filter(c => c.status === 'completed');
  const rejected = relevant.filter(c => c.status === 'rejected');

  const stats = [
    { label: 'Pending Registry Review', value: pendingReview.length, icon: Inbox, color: 'text-warning' },
    { label: 'Registration Completed', value: completed.length, icon: CheckCircle2, color: 'text-success' },
    { label: 'Rejected', value: rejected.length, icon: XCircle, color: 'text-destructive' },
    { label: 'Blockchain Verified', value: relevant.filter(c => c.blockchainRecord?.verified).length, icon: Shield, color: 'text-primary' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">Registry Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">Welcome, {currentUser.name} — Registry Officer</p>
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

      {/* Received Applications Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Inbox className="h-4 w-4 text-warning" />
            Received Applications ({pendingReview.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {pendingReview.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">No applications pending review.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Case ID</TableHead>
                  <TableHead>Submission Date</TableHead>
                  <TableHead>Originating Notary</TableHead>
                  <TableHead>Property Details</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-10"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pendingReview.map(c => (
                  <TableRow key={c.id} className="cursor-pointer hover:bg-muted/50">
                    <TableCell>
                      <Link to={`/registry/case/${c.id}`} className="font-medium text-primary hover:underline font-mono text-xs">
                        {c.contractNumber}
                      </Link>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(c.updatedAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-sm">{c.notaryName}</TableCell>
                    <TableCell>
                      <div className="space-y-0.5">
                        <p className="text-sm">{c.property.address || '—'}</p>
                        <p className="text-xs text-muted-foreground">Parcel: {c.property.parcelNumber || '—'}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-warning border-warning/30 text-xs">
                        <Clock className="h-3 w-3 mr-1" />Pending Review
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Link to={`/registry/case/${c.id}`}><ArrowRight className="h-4 w-4 text-muted-foreground" /></Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Completed Registrations */}
      {completed.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-success" />
              Completed Registrations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Case ID</TableHead>
                  <TableHead>Property</TableHead>
                  <TableHead>Blockchain</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-10"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {completed.slice(0, 10).map(c => (
                  <TableRow key={c.id}>
                    <TableCell>
                      <Link to={`/registry/case/${c.id}`} className="font-medium text-primary hover:underline text-xs font-mono">
                        {c.contractNumber}
                      </Link>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{c.property.address}</TableCell>
                    <TableCell>
                      {c.blockchainRecord?.verified ? (
                        <Badge variant="outline" className="text-success border-success/30 text-xs">
                          <Shield className="h-3 w-3 mr-1" />Verified
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-muted-foreground text-xs">Unverified</Badge>
                      )}
                    </TableCell>
                    <TableCell><StatusBadge status={c.status} /></TableCell>
                    <TableCell>
                      <Link to={`/registry/case/${c.id}`}><ArrowRight className="h-4 w-4 text-muted-foreground" /></Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Rejected Cases */}
      {rejected.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <XCircle className="h-4 w-4 text-destructive" />
              Rejected Cases
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="divide-y divide-border">
              {rejected.slice(0, 5).map(c => (
                <Link key={c.id} to={`/registry/case/${c.id}`} className="flex items-center justify-between py-3 hover:bg-muted/50 px-2 -mx-2 rounded transition-colors">
                  <div className="space-y-1">
                    <p className="text-sm font-medium font-mono">{c.contractNumber}</p>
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
