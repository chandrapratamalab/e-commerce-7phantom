export const BRAND = {
  name: "7PHANTOM",
  tagline: "Game keys, currency, and boosting. Pay with crypto.",
  description:
    "Instant game keys, in-game currency, and pro boosting with crypto payments and a fee-saving wallet.",
} as const;

export const NAV_LINKS = [
  { label: "Store", href: "/#featured" },
  { label: "Categories", href: "/#categories" },
  { label: "Fees", href: "/#fees" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "FAQ", href: "/#faq" },
] as const;

export const CRYPTO_ASSETS = ["USDT", "USDC", "BTC", "ETH"] as const;

export const SITE_URL =
  process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
