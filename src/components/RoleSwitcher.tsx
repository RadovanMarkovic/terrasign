import { useApp } from '@/context/AppContext';
import { MOCK_USERS } from '@/data/mockData';
import { User, UserRole } from '@/types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Shield, User as UserIcon, Building2, Scale, FileCheck } from 'lucide-react';

const ROLE_ICONS: Record<UserRole, React.ReactNode> = {
  buyer: <UserIcon className="h-4 w-4" />,
  seller: <Building2 className="h-4 w-4" />,
  notary: <Scale className="h-4 w-4" />,
  registry: <FileCheck className="h-4 w-4" />,
  admin: <Shield className="h-4 w-4" />,
};

const RoleSwitcher = () => {
  const { currentUser, setCurrentUser } = useApp();

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-muted-foreground">Role:</span>
      <Select
        value={currentUser.id}
        onValueChange={(id) => {
          const user = MOCK_USERS.find(u => u.id === id);
          if (user) setCurrentUser(user);
        }}
      >
        <SelectTrigger className="w-[180px] h-8 text-xs bg-sidebar-accent border-sidebar-border text-sidebar-foreground">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {MOCK_USERS.map(u => (
            <SelectItem key={u.id} value={u.id}>
              <span className="flex items-center gap-2">
                {ROLE_ICONS[u.role]}
                {u.name} ({u.role})
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default RoleSwitcher;
