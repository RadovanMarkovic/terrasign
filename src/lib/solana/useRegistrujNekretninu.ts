import { useCallback, useState } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { PublicKey, SystemProgram } from '@solana/web3.js';
import { Program, AnchorProvider, BN, Idl } from '@coral-xyz/anchor';
import { TERRA_SIGN_IDL, PROGRAM_ID } from './idl';

interface RegistrationParams {
  brojParcele: string;
  cena: number;
  adresaNekretnine: string;
  prodavacPubkey?: string; // optional seller wallet pubkey
}

// Dummy seller pubkey fallback
const DUMMY_SELLER_PUBKEY = '11111111111111111111111111111111';

export function useRegistrujNekretninu() {
  const { connection } = useConnection();
  const wallet = useWallet();
  const [loading, setLoading] = useState(false);

  const execute = useCallback(async (params: RegistrationParams): Promise<string> => {
    if (!wallet.publicKey || !wallet.signTransaction) {
      throw new Error('Wallet not connected');
    }

    setLoading(true);
    try {
      const provider = new AnchorProvider(
        connection,
        wallet as any,
        { commitment: 'confirmed' }
      );

      const programId = new PublicKey(PROGRAM_ID);
      // @ts-ignore - Anchor version typing mismatch
      const program = new Program(TERRA_SIGN_IDL as unknown as Idl, programId, provider);

      const prodavacKey = new PublicKey(params.prodavacPubkey || DUMMY_SELLER_PUBKEY);

      // Derive PDA: seeds = ["nekretnina", parcel_number]
      const [nekretninaPda] = PublicKey.findProgramAddressSync(
        [Buffer.from('nekretnina'), Buffer.from(params.brojParcele)],
        programId
      );

      const tx = await program.methods
        .registrujNekretninu(
          params.brojParcele,
          new BN(params.cena),
          params.adresaNekretnine
        )
        .accounts({
          nekretnina: nekretninaPda,
          prodavac: prodavacKey,
          ovlascenoLice: wallet.publicKey,
          systemProgram: SystemProgram.programId,
        })
        .rpc();

      return tx;
    } finally {
      setLoading(false);
    }
  }, [connection, wallet]);

  return {
    execute,
    loading,
    connected: wallet.connected,
    publicKey: wallet.publicKey,
  };
}
