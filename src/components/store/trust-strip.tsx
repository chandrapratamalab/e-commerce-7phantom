import { Container } from "@/components/layout/container";

const items = [
  { label: "Delivery", value: "Auto or manual, labeled" },
  { label: "Compliance", value: "AML-screened" },
  { label: "Payments", value: "Crypto-only" },
  { label: "Wallet", value: "0% at checkout" },
];

export function TrustStrip() {
  return (
    <section
      aria-label="Why buy from 7PHANTOM"
      className="border-b border-border"
    >
      <Container>
        <div className="grid grid-cols-2 gap-px bg-border lg:grid-cols-4">
          {items.map((item) => (
            <div key={item.label} className="bg-background px-4 py-4 sm:px-5">
              <p className="font-sans text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                {item.label}
              </p>
              <p className="mt-1 text-sm text-foreground/80">{item.value}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
