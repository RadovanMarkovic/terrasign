import { useApp } from '@/context/AppContext';
import { Loader2 } from 'lucide-react';
import BuyerSellerDashboard from './dashboards/BuyerSellerDashboard';
import SellerDashboard from './dashboards/SellerDashboard';
import NotaryDashboard from './dashboards/NotaryDashboard';
import RegistryDashboard from './dashboards/RegistryDashboard';
import AdminDashboard from './dashboards/AdminDashboard';

const Dashboard = () => {
  const { currentUser, casesLoading } = useApp();
  const role = currentUser.role;

  if (casesLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  switch (role) {
    case 'buyer':
      return <BuyerSellerDashboard />;
    case 'seller':
      return <SellerDashboard />;
    case 'notary':
      return <NotaryDashboard />;
    case 'registry':
      return <RegistryDashboard />;
    case 'admin':
      return <AdminDashboard />;
    default:
      return <BuyerSellerDashboard />;
  }
};

export default Dashboard;