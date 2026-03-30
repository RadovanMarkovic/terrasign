import { useApp } from '@/context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Link } from 'react-router-dom';
import { Link2, Shield, CheckCircle2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { toast } from 'sonner';

const BlockchainPage = () => {
  const { cases } = useApp();
  const [walletConnected, setWalletConnected] = useState(false);
  const verifiedCases = cases.filter(c => c.blockchainRecord);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-display font-bold">Blockchain Verification</h1>
        <Button
          variant={walletConnected ? 'outline' : 'default'}
          onClick={() => {
            setWalletConnected(!walletConnected);
            toast.success(walletConnected ? 'Wallet disconnected' : 'Wallet connected (simulated)');
          }}
        >
          <Link2 className="h-4 w-4 mr-2" />
          {walletConnected ? 'Disconnect Wallet' : 'Connect Wallet'}
        </Button>
      </div>

      {walletConnected && (
        <Card className="border-success/30 bg-success/5">
          <CardContent className="p-4 flex items-center gap-3">
            <Shield className="h-5 w-5 text-success" />
            <div>
              <p className="text-sm font-medium">Wallet Connected</p>
              <p className="text-xs text-muted-foreground font-mono">0x742d...4a2E (Simulated)</p>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Verified Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          {verifiedCases.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No blockchain records yet.</p>
          ) : (
            <div className="space-y-4">
              {verifiedCases.map(c => (
                <div key={c.id} className="p-4 border rounded-lg space-y-3">
                  <div className="flex items-center justify-between">
                    <Link to={`/cases/${c.id}`} className="text-sm font-medium text-primary hover:underline">{c.contractNumber}</Link>
                    <div className="flex items-center gap-1 text-success text-xs">
                      <CheckCircle2 className="h-3.5 w-3.5" />Verified
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-muted-foreground">TX ID: </span>
                      <span className="font-mono break-all">{c.blockchainRecord!.transactionId}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Hash: </span>
                      <span className="font-mono break-all">{c.blockchainRecord!.hash.substring(0, 32)}...</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Block: </span>
                      <span>{c.blockchainRecord!.blockNumber}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Network: </span>
                      <span>{c.blockchainRecord!.network}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default BlockchainPage;
