import { useCallback, useState } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { PublicKey, SystemProgram } from '@solana/web3.js';
import { Program, AnchorProvider, BN, Idl } from '@coral-xyz/anchor';
import { TERRA_SIGN_IDL, PROGRAM_ID } from './idl';

interface RegistrationParams {
  brojParcele: string;
  cena: number;
  adresaNekretnine: string;
  prodavacPubkey?: string;
}

const DUMMY_SELLER_PUBKEY = '11111111111111111111111111111111';

export function useRegistrujNekretninu() {
  const { connection } = useConnection();
  const wallet = useWallet();
  const [loading, setLoading] = useState(false);

  const execute = useCallback(async (params: RegistrationParams): Promise<string> => {
    // Validate wallet
    if (!wallet.publicKey || !wallet.signTransaction) {
      throw new Error('Wallet not connected. Please connect your Phantom wallet first.');
    }

    // Validate inputs before proceeding
    if (!params.brojParcele || params.brojParcele.trim() === '') {
      throw new Error('Parcel number (brojParcele) is required and cannot be empty.');
    }
    if (params.cena === undefined || params.cena === null || isNaN(Number(params.cena))) {
      throw new Error('Price (cena) is required and must be a valid number.');
    }
    if (!params.adresaNekretnine || params.adresaNekretnine.trim() === '') {
      throw new Error('Property address (adresaNekretnine) is required and cannot be empty.');
    }

    const parcelNumber = params.brojParcele.trim();
    const priceValue = Math.round(Number(params.cena));
    const address = params.adresaNekretnine.trim();

    console.log('[Solana] Starting registration with params:', {
      brojParcele: parcelNumber,
      cena: priceValue,
      adresaNekretnine: address,
      wallet: wallet.publicKey.toBase58(),
    });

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
        [Buffer.from('nekretnina'), Buffer.from(parcelNumber)],
        programId
      );

      console.log('[Solana] PDA:', nekretninaPda.toBase58());
      console.log('[Solana] BN price:', priceValue.toString());

      // Convert price to BN safely
      const priceBN = new BN(priceValue.toString());

      const tx = await program.methods
        .registrujNekretninu(
          parcelNumber,
          priceBN,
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
