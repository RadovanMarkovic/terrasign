import { useApp } from '@/context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Shield, User, Building2, Scale, FileCheck } from 'lucide-react';

const ROLE_ICONS = {
  buyer: User,
  seller: Building2,
  notary: Scale,
  registry: FileCheck,
  admin: Shield,
};

const UsersPage = () => {
  const { users } = useApp();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-display font-bold">User Management</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {users.map(u => {
          const Icon = ROLE_ICONS[u.role];
          return (
            <Card key={u.id}>
              <CardContent className="p-5 flex items-center gap-4">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">{u.name}</p>
                  <p className="text-xs text-muted-foreground">{u.email}</p>
                </div>
                <Badge variant="secondary" className="capitalize text-xs">{u.role}</Badge>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default UsersPage;
