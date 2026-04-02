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

const DUMMY_SELLER_PUBKEY = '11111111111111111111111111111111';

export function useRegistrujNekretninu() {
  const { connection } = useConnection();
  const wallet = useWallet();
  const [loading, setLoading] = useState(false);

  const execute = useCallback(async (params: RegistrationParams): Promise<string> => {
    if (!wallet.publicKey || !wallet.signTransaction) {
      throw new Error('Wallet not connected. Please connect your Phantom wallet first.');
    }

    if (!params.brojParcele || params.brojParcele.trim() === '') {
      throw new Error('Parcel number (brojParcele) is required and cannot be empty.');
    }

    if (!params.adresaNekretnine || params.adresaNekretnine.trim() === '') {
      throw new Error('Property address (adresaNekretnine) is required and cannot be empty.');
    }

    const parcelNumber = String(params.brojParcele || '').trim();
    const cena = String(params.cena ?? '');
    const address = String(params.adresaNekretnine || '').trim();

    if (!parcelNumber) {
      console.error('PDA Error: brojParcele is missing!');
      throw new Error('Cannot derive PDA: parcel number is empty.');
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

      // Use the connected wallet as prodavac to avoid invalid pubkey errors
      const prodavacKey = params.prodavacPubkey
        ? new PublicKey(params.prodavacPubkey)
        : wallet.publicKey!;

      console.log('[Solana] PDA seeds:', {
        seed0: 'nekretnina',
        seed1: parcelNumber,
        prodavac: prodavacKey.toBase58(),
      });

      const [nekretninaPda] = PublicKey.findProgramAddressSync(
        [Buffer.from('nekretnina'), Buffer.from(parcelNumber)],
        programId
      );

      console.log('Blockchain Payload:', {
        parcel_number: parcelNumber,
        cena,
        address,
        nekretninaPda: nekretninaPda.toBase58(),
        programId: programId.toBase58(),
      });

      const tx = await program.methods
        .registrujNekretninu(
          parcelNumber,
          cena,
          address
        )
        .accounts({
          nekretnina: nekretninaPda,
          prodavac: prodavacKey,
          ovlascenoLice: wallet.publicKey,
          systemProgram: SystemProgram.programId,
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

