import { Link, useLocation } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import RoleSwitcher from '@/components/RoleSwitcher';
import {
  LayoutDashboard, FolderPlus, Search, Link2, Users,
  FileText, ChevronLeft, ChevronRight,
} from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

const AppSidebar = () => {
  const { currentUser } = useApp();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const role = currentUser.role;

  const links = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard, roles: ['buyer', 'seller', 'notary', 'registry', 'admin'] },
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
        {!collapsed && <RoleSwitcher />}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center justify-center w-full py-1.5 rounded text-sidebar-foreground/50 hover:text-sidebar-foreground transition-colors"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>
    </aside>
  );
};

export default AppSidebar;
