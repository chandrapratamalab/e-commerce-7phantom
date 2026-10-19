export const BRAND = {
  name: "7PHANTOM",
  tagline: "Game keys, currency, and boosting. Pay with crypto.",
  description:
    "Instant game keys, in-game currency, and pro boosting with crypto payments and a fee-saving wallet.",
} as const;

export const NAV_LINKS = [
  { label: "Store", href: "/products" },
  { label: "Categories", href: "/#categories" },
  { label: "Fees", href: "/#fees" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "FAQ", href: "/#faq" },
] as const;

export const CRYPTO_ASSETS = ["USDT", "USDC", "BTC", "ETH"] as const;

export const SITE_URL =
  process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export const MOCK_CURRENT_DATE = "2026-10-19T00:00:00.000Z";

export interface CryptoCurrencyOption {
  id: string;
  name: string;
  asset: string;
  network: string;
  networkName: string;
  rateUsd: number;
  decimals: number;
  address: string;
  confirmations: string;
  popular?: boolean;
}

export const SUPPORTED_CRYPTO_CURRENCIES: CryptoCurrencyOption[] = [
  {
    id: "usdt-trc20",
    name: "Tether",
    asset: "USDT",
    network: "TRC20",
    networkName: "Tron (TRC20)",
    rateUsd: 1.0,
    decimals: 2,
    address: "TQ8xV9m4K2pR7sL1dC6nH3wF5jB0aE2",
    confirmations: "1 block (~1 min)",
    popular: true,
  },
  {
    id: "usdt-bep20",
    name: "Tether",
    asset: "USDT",
    network: "BEP20",
    networkName: "BNB Smart Chain (BEP20)",
    rateUsd: 1.0,
    decimals: 2,
    address: "0x71C67e812586b5c3b9b46e32F8b5B2D8E3c10F7e",
    confirmations: "15 blocks (~1 min)",
    popular: true,
  },
  {
    id: "btc",
    name: "Bitcoin",
    asset: "BTC",
    network: "BTC",
    networkName: "Bitcoin Mainnet",
    rateUsd: 65000.0,
    decimals: 6,
    address: "bc1qa8j3d9f2l6r4t7v8c2n5x1z0w9e8u7s6m4p2q1",
    confirmations: "2 blocks (~20 mins)",
    popular: true,
  },
  {
    id: "ltc",
    name: "Litecoin",
    asset: "LTC",
    network: "LTC",
    networkName: "Litecoin Mainnet",
    rateUsd: 75.0,
    decimals: 4,
    address: "ltc1q5n8k3m2p7r9s4t6v1w8x0z2y4e6u8a1b3c5d7",
    confirmations: "6 blocks (~15 mins)",
    popular: true,
  },
  {
    id: "eth",
    name: "Ethereum",
    asset: "ETH",
    network: "ERC20",
    networkName: "Ethereum Mainnet (ERC20)",
    rateUsd: 3200.0,
    decimals: 6,
    address: "0x3aF82e79E5829b359814bA94D26d60Fe4F281358",
    confirmations: "12 blocks (~3 mins)",
  },
  {
    id: "sol",
    name: "Solana",
    asset: "SOL",
    network: "SOL",
    networkName: "Solana Mainnet",
    rateUsd: 150.0,
    decimals: 4,
    address: "9xQeWvG816bUx9EPjHmaT23yvVM2ZWbrrpZb9PusVFin",
    confirmations: "32 slots (~15 sec)",
  },
  {
    id: "usdc-polygon",
    name: "USD Coin",
    asset: "USDC",
    network: "Polygon",
    networkName: "Polygon PoS",
    rateUsd: 1.0,
    decimals: 2,
    address: "0x9812A45B83B102047EaE618a8A502c7Db683D9F2",
    confirmations: "30 blocks (~1 min)",
  },
];
