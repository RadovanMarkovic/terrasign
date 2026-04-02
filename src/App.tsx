import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/useAuth";
import { AppProvider } from "@/context/AppContext";
import { SolanaProviders } from "@/lib/solana/WalletProvider";
import ProtectedRoute from "@/components/ProtectedRoute";
import AppSidebar from "@/components/AppSidebar";
import Dashboard from "@/pages/Dashboard";
import CaseDetail from "@/pages/CaseDetail";
import CreateCase from "@/pages/CreateCase";
import CaseList from "@/pages/CaseList";
import SearchPage from "@/pages/SearchPage";
import BlockchainPage from "@/pages/BlockchainPage";
import UsersPage from "@/pages/UsersPage";
import LoginPage from "@/pages/LoginPage";
import SignupPage from "@/pages/SignupPage";
import NotFound from "./pages/NotFound.tsx";

// Seller pages
import SellerContractsList from "@/pages/seller/SellerContractsList";
import SellerContractReview from "@/pages/seller/SellerContractReview";
import SellerPropertiesList from "@/pages/seller/SellerPropertiesList";
import SellerPropertyConfirmation from "@/pages/seller/SellerPropertyConfirmation";
import SellerConsentsList from "@/pages/seller/SellerConsentsList";
import SellerTransferConsent from "@/pages/seller/SellerTransferConsent";
import SellerSignaturesList from "@/pages/seller/SellerSignaturesList";
import SellerSign from "@/pages/seller/SellerSign";

// Registry pages
import RegistryCaseReview from "@/pages/registry/RegistryCaseReview";

const queryClient = new QueryClient();

const AppLayout = ({ children }: { children: React.ReactNode }) => (
  <div className="flex min-h-screen">
    <AppSidebar />
    <main className="flex-1 p-6 lg:p-8 overflow-auto">{children}</main>
  </div>
);

const ProtectedLayout = ({ children, roles }: { children: React.ReactNode; roles?: Array<'buyer' | 'seller' | 'notary' | 'registry' | 'admin'> }) => (
  <ProtectedRoute allowedRoles={roles}>
    <AppLayout>{children}</AppLayout>
  </ProtectedRoute>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <AppProvider>
          <SolanaProviders>
            <Toaster />
            <Sonner />
          <BrowserRouter>
            <Routes>
              {/* Public routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />

              {/* Protected routes - all roles */}
              <Route path="/" element={<ProtectedLayout><Dashboard /></ProtectedLayout>} />
              <Route path="/cases/:id" element={<ProtectedLayout><CaseDetail /></ProtectedLayout>} />

              {/* Seller routes */}
              <Route path="/seller/contracts" element={<ProtectedLayout roles={['seller']}><SellerContractsList /></ProtectedLayout>} />
              <Route path="/seller/contract/:id" element={<ProtectedLayout roles={['seller']}><SellerContractReview /></ProtectedLayout>} />
              <Route path="/seller/properties" element={<ProtectedLayout roles={['seller']}><SellerPropertiesList /></ProtectedLayout>} />
              <Route path="/seller/property/:id" element={<ProtectedLayout roles={['seller']}><SellerPropertyConfirmation /></ProtectedLayout>} />
              <Route path="/seller/consents" element={<ProtectedLayout roles={['seller']}><SellerConsentsList /></ProtectedLayout>} />
              <Route path="/seller/consent/:id" element={<ProtectedLayout roles={['seller']}><SellerTransferConsent /></ProtectedLayout>} />
              <Route path="/seller/signatures" element={<ProtectedLayout roles={['seller']}><SellerSignaturesList /></ProtectedLayout>} />
              <Route path="/seller/sign/:id" element={<ProtectedLayout roles={['seller']}><SellerSign /></ProtectedLayout>} />

              {/* Notary only */}
              <Route path="/cases/new" element={<ProtectedLayout roles={['notary']}><CreateCase /></ProtectedLayout>} />

              {/* Notary, Registry, Admin */}
              <Route path="/cases" element={<ProtectedLayout roles={['notary', 'registry', 'admin']}><CaseList /></ProtectedLayout>} />
              <Route path="/search" element={<ProtectedLayout roles={['notary', 'registry', 'admin']}><SearchPage /></ProtectedLayout>} />
              <Route path="/blockchain" element={<ProtectedLayout roles={['notary', 'registry', 'admin']}><BlockchainPage /></ProtectedLayout>} />

              {/* Registry routes */}
              <Route path="/registry/case/:id" element={<ProtectedLayout roles={['registry', 'admin']}><RegistryCaseReview /></ProtectedLayout>} />

              {/* Admin only */}
              <Route path="/users" element={<ProtectedLayout roles={['admin']}><UsersPage /></ProtectedLayout>} />

              {/* Admin only */}
              <Route path="/users" element={<ProtectedLayout roles={['admin']}><UsersPage /></ProtectedLayout>} />

              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
          </SolanaProviders>
        </AppProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
