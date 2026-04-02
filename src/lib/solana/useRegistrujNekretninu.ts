import { useCallback, useState } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { PublicKey, SystemProgram } from '@solana/web3.js';
import { Program, AnchorProvider, Idl } from '@coral-xyz/anchor';
import { TERRA_SIGN_IDL, PROGRAM_ID } from './idl';

interface RegistrationParams {
  brojParcele: string;
  cena?: string;
  adresaNekretnine: string;
  prodavacPubkey?: string;
}

export function useRegistrujNekretninu() {
  const { connection } = useConnection();
  const wallet = useWallet();
  const [loading, setLoading] = useState(false);

  const execute = useCallback(async (params: RegistrationParams): Promise<string> => {
    if (!wallet.publicKey || !wallet.signTransaction) {
      throw new Error('Wallet not connected. Please connect your Phantom wallet first.');
    }

    // Strict string sanitization — no BN, no numbers
    const parcelNumber = String(params.brojParcele || '').trim();
    const cena = String(params.cena ?? '');
    const address = String(params.adresaNekretnine || '').trim();

    if (!parcelNumber) {
      throw new Error('Cannot derive PDA: parcel number is empty.');
    }

    if (!address) {
      throw new Error('Property address (adresaNekretnine) is required.');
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

      // Use connected wallet as prodavac fallback
      const prodavacKey = params.prodavacPubkey
        ? new PublicKey(params.prodavacPubkey)
        : wallet.publicKey!;

      // PDA derivation using seeds: ["nekretnina", parcel_number]
      const [nekretninaPda] = PublicKey.findProgramAddressSync(
        [Buffer.from('nekretnina'), Buffer.from(parcelNumber)],
        programId
      );

      console.log('[Solana] PDA seeds:', {
        seed0: 'nekretnina',
        seed1: parcelNumber,
        prodavac: prodavacKey.toBase58(),
      });

      console.log('Blockchain Payload:', {
        broj_parcele: parcelNumber,
        cena,
        adresa_nekretnine: address,
        nekretninaPda: nekretninaPda.toBase58(),
        programId: programId.toBase58(),
      });

      // Call with snake_case account keys matching IDL exactly
      const tx = await program.methods
        .registrujNekretninu(
          parcelNumber,
          cena,
          address
        )
        .accounts({
          nekretnina: nekretninaPda,
          prodavac: prodavacKey,
          ovlasceno_lice: wallet.publicKey,
          system_program: SystemProgram.programId,
        })
        .rpc();

      console.log('[Solana] Transaction successful:', tx);
      return tx;
    } catch (err: any) {
      console.error('[Solana] Transaction failed:', err);
      console.error('[Solana] Error details:', {
        message: err?.message,
        logs: err?.logs,
        code: err?.code,
      });
      throw err;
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
