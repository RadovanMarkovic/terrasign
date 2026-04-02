import { useApp } from '@/context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Link } from 'react-router-dom';
import { Shield, CheckCircle2, ExternalLink, Wallet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';

const PROGRAM_ID = 'HfDBi9baSy5kAHVoFUXCBrvkHH6WrFaExx2HALwrTqDp';

const BlockchainPage = () => {
  const { cases } = useApp();
  const { publicKey, connected } = useWallet();
  const verifiedCases = cases.filter(c => c.blockchainRecord);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-display font-bold">Blockchain Verification</h1>
        <WalletMultiButton className="!bg-primary !text-primary-foreground !rounded-md !h-10 !text-sm !font-medium" />
      </div>

      {connected && publicKey && (
        <Card className="border-success/30 bg-success/5">
          <CardContent className="p-4 flex items-center gap-3">
            <Shield className="h-5 w-5 text-success" />
            <div>
              <p className="text-sm font-medium">Solana Wallet Connected</p>
              <p className="text-xs text-muted-foreground font-mono">
                {publicKey.toBase58().substring(0, 6)}...{publicKey.toBase58().slice(-4)}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="border-muted">
        <CardContent className="p-4 flex items-center gap-3">
          <Wallet className="h-5 w-5 text-muted-foreground" />
          <div>
            <p className="text-sm font-medium">Network: Solana Devnet</p>
            <p className="text-xs text-muted-foreground font-mono">Program: {PROGRAM_ID.substring(0, 8)}...{PROGRAM_ID.slice(-4)}</p>
          </div>
        </CardContent>
      </Card>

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
                      <span className="text-muted-foreground">TX Signature: </span>
                      <span className="font-mono break-all">{c.blockchainRecord!.transactionId}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Document Hash: </span>
                      <span className="font-mono break-all">{c.blockchainRecord!.hash.substring(0, 32)}...</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Network: </span>
                      <span>{c.blockchainRecord!.network}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Timestamp: </span>
                      <span>{new Date(c.blockchainRecord!.timestamp).toLocaleString()}</span>
                    </div>
                  </div>
                  <a
                    href={`https://solscan.io/tx/${c.blockchainRecord!.transactionId}?cluster=devnet`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-primary hover:underline font-medium"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />View on Solscan
                  </a>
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
