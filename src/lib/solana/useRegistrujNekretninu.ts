import { useCallback, useState } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { PublicKey, SystemProgram } from '@solana/web3.js';
import { Program, AnchorProvider, Idl } from '@coral-xyz/anchor';
import { TERRA_SIGN_IDL, PROGRAM_ID } from './idl';

interface RegistrationParams {
  brojParcele: string;
  cena: number | string;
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

    if (params.cena === undefined || params.cena === null) {
      throw new Error('Price (cena) is required.');
    }

    if (!params.adresaNekretnine || params.adresaNekretnine.trim() === '') {
      throw new Error('Property address (adresaNekretnine) is required and cannot be empty.');
    }

    const parcelNumber = params.brojParcele.trim();
    const priceString = String(params.cena);
    const address = params.adresaNekretnine.trim();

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

      const [nekretninaPda] = PublicKey.findProgramAddressSync(
        [Buffer.from('nekretnina'), Buffer.from(parcelNumber)],
        programId
      );

      console.log('Blockchain Payload:', {
        parcel_number: parcelNumber,
        price: priceString,
        address,
        nekretninaPda: nekretninaPda.toBase58(),
        programId: programId.toBase58(),
      });

      const tx = await program.methods
        .registrujNekretninu(
          parcelNumber,
          priceString,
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

