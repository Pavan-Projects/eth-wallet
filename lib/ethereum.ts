// All communication with the Ethereum (Sepolia testnet) blockchain goes through here.
// Under the hood these are JSON-RPC calls to Alchemy — the same kind you tested with curl.

import { ethers } from 'ethers'

/** A connection to Sepolia via your Alchemy endpoint. */
export function getProvider(): ethers.JsonRpcProvider {
  const key = process.env.NEXT_PUBLIC_ALCHEMY_API_KEY
  if (!key) {
    throw new Error('Missing NEXT_PUBLIC_ALCHEMY_API_KEY in .env.local')
  }
  return new ethers.JsonRpcProvider(`https://eth-sepolia.g.alchemy.com/v2/${key}`)
}

/** ETH balance of an address, formatted as a decimal string (Wei -> ETH). */
export async function getBalance(address: string): Promise<string> {
  const provider = getProvider()
  const wei = await provider.getBalance(address)
  return ethers.formatEther(wei)
}

/** Transaction count for an address — the next nonce to use when sending. */
export async function getNonce(address: string): Promise<number> {
  const provider = getProvider()
  return provider.getTransactionCount(address)
}

export interface TxPreview {
  nonce: number
  gasLimit: bigint
  /** Gas price (maxFeePerGas) in Wei. */
  gasPrice: bigint
  /** Estimated max network fee in ETH (gasLimit * gasPrice). */
  feeEth: string
  /** amount + fee, in ETH. */
  totalEth: string
}

/**
 * Build a preview of a send: real nonce, real gas estimate, real fee — without sending.
 * This is what the Send screen shows before the user commits.
 */
export async function previewTransaction(
  from: string,
  to: string,
  amountEth: string,
): Promise<TxPreview> {
  const provider = getProvider()
  const value = ethers.parseEther(amountEth)

  const [nonce, feeData, gasLimit] = await Promise.all([
    provider.getTransactionCount(from),
    provider.getFeeData(),
    provider.estimateGas({ from, to, value }),
  ])

  // A plain ETH transfer is ~21000 gas; estimateGas confirms it on-chain.
  const gasPrice = feeData.maxFeePerGas ?? feeData.gasPrice ?? BigInt(0)
  const feeWei = gasLimit * gasPrice
  const totalWei = value + feeWei

  return {
    nonce,
    gasLimit,
    gasPrice,
    feeEth: ethers.formatEther(feeWei),
    totalEth: ethers.formatEther(totalWei),
  }
}

/**
 * Sign and broadcast an ETH transfer.
 * ethers fills in nonce + gas + chainId, signs with the private key (producing v/r/s),
 * and sends the raw signed tx to Alchemy, which propagates it to the network.
 * Returns the transaction response (its `.hash` shows up on Etherscan immediately).
 */
export async function sendEth(
  privateKey: string,
  to: string,
  amountEth: string,
): Promise<ethers.TransactionResponse> {
  const provider = getProvider()
  const wallet = new ethers.Wallet(privateKey, provider)
  return wallet.sendTransaction({
    to,
    value: ethers.parseEther(amountEth),
  })
}

/** True if `value` is a well-formed Ethereum address. */
export function isAddress(value: string): boolean {
  return ethers.isAddress(value.trim())
}

/** Etherscan link for a transaction hash (Sepolia). */
export function explorerTxUrl(hash: string): string {
  return `https://sepolia.etherscan.io/tx/${hash}`
}

/** Etherscan link for an address (Sepolia). */
export function explorerAddressUrl(address: string): string {
  return `https://sepolia.etherscan.io/address/${address}`
}
