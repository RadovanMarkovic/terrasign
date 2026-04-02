import { Link, useLocation } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/hooks/useAuth';
import {
  LayoutDashboard, FolderPlus, Search, Link2, Users,
  FileText, ChevronLeft, ChevronRight, LogOut, MapPin, PenTool, ShieldAlert, Eye,
} from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const AppSidebar = () => {
  const { currentUser } = useApp();
  const { signOut } = useAuth();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const role = currentUser.role;

  const links = [
    { to: '/', label: role === 'seller' ? 'My Properties' : 'Dashboard', icon: LayoutDashboard, roles: ['buyer', 'seller', 'notary', 'registry', 'admin'] },
    { to: '/seller/contracts', label: 'Contract Overview', icon: Eye, roles: ['seller'] },
    { to: '/seller/properties', label: 'Property Confirmation', icon: MapPin, roles: ['seller'] },
    { to: '/seller/consents', label: 'Transfer Consent', icon: ShieldAlert, roles: ['seller'] },
    { to: '/seller/signatures', label: 'Signature', icon: PenTool, roles: ['seller'] },
    { to: '/cases/new', label: 'New Case', icon: FolderPlus, roles: ['notary'] },
    { to: '/cases', label: 'All Cases', icon: FileText, roles: ['notary', 'registry', 'admin'] },
    { to: '/search', label: 'Search', icon: Search, roles: ['notary', 'registry', 'admin'] },
    { to: '/blockchain', label: 'Blockchain', icon: Link2, roles: ['notary', 'registry', 'admin'] },
    { to: '/users', label: 'Users', icon: Users, roles: ['admin'] },
  ];

  const visibleLinks = links.filter(l => l.roles.includes(role));

  return (
    <aside className={cn(
      'flex flex-col bg-sidebar border-r border-sidebar-border transition-all duration-300 h-screen sticky top-0',
      collapsed ? 'w-16' : 'w-64'
    )}>
      <div className="flex items-center gap-3 px-4 py-5 border-b border-sidebar-border">
        {!collapsed && (
          <div>
            <h1 className="font-display text-lg font-bold text-sidebar-primary">TerraSign</h1>
            <p className="text-[10px] text-sidebar-foreground/60">Real Estate Contracts</p>
          </div>
        )}
        {collapsed && <span className="font-display text-lg font-bold text-sidebar-primary mx-auto">T</span>}
      </div>

      <nav className="flex-1 py-4 space-y-1 px-2">
        {visibleLinks.map(link => {
          const active = location.pathname === link.to;
          return (
            <Link
              key={link.to}
              to={link.to}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors',
                active
                  ? 'bg-sidebar-accent text-sidebar-primary font-medium'
                  : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'
              )}
            >
              <link.icon className="h-4 w-4 shrink-0" />
              {!collapsed && <span>{link.label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-sidebar-border p-3 space-y-3">
        {!collapsed && (
          <div className="px-1">
            <p className="text-xs font-medium text-sidebar-foreground truncate">{currentUser.name}</p>
            <p className="text-[10px] text-sidebar-foreground/60 capitalize">{role}</p>
          </div>
        )}
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={signOut}
            className="text-sidebar-foreground/50 hover:text-sidebar-foreground hover:bg-sidebar-accent flex-1"
          >
            <LogOut className="h-4 w-4" />
            {!collapsed && <span className="ml-2 text-xs">Sign Out</span>}
          </Button>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1.5 rounded text-sidebar-foreground/50 hover:text-sidebar-foreground transition-colors"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </aside>
  );
};

export default AppSidebar;
