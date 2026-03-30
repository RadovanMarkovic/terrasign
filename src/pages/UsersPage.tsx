import { useApp } from '@/context/AppContext';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Shield, User, Building2, Scale, FileCheck } from 'lucide-react';
import type { UserRole } from '@/types';

const ROLE_ICONS: Record<UserRole, React.FC<{ className?: string }>> = {
  buyer: User,
  seller: Building2,
  notary: Scale,
  registry: FileCheck,
  admin: Shield,
};

const UsersPage = () => {
  const { currentUser } = useApp();

  // In a real app, this would query all users from the database
  // For now show current user info
  const Icon = ROLE_ICONS[currentUser.role];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-display font-bold">User Management</h1>
      <p className="text-sm text-muted-foreground">Admin panel — manage user roles and accounts.</p>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Icon className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium">{currentUser.name}</p>
              <p className="text-xs text-muted-foreground">{currentUser.email}</p>
            </div>
            <Badge variant="secondary" className="capitalize text-xs">{currentUser.role}</Badge>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default UsersPage;
