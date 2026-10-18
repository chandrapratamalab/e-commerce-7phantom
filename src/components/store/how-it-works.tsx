import { Container } from "@/components/layout/container";

const steps = [
  {
    step: "01",
    title: "Pick your product",
    description:
      "Browse keys, in-game currency, skins, or services. Every price is in USD with stock and delivery labeled.",
  },
  {
    step: "02",
    title: "Pay your way",
    description:
      "Pay directly with crypto at +5%, or top up at +3% and spend the balance at 0%.",
  },
  {
    step: "03",
    title: "Get it delivered",
    description:
      "Auto-delivered products reveal the code instantly. Manual services are handled by the team and tracked in your orders.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-16 lg:py-24">
      <Container>
        <h2 className="max-w-2xl font-heading text-3xl font-semibold tracking-[-0.02em] text-foreground sm:text-4xl">
          From checkout to code.
        </h2>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
          No account juggling, no hidden conversions. Pick the product, settle
          in crypto, and get the code or the handoff.
        </p>

        <div className="mt-10 grid border-y border-border md:grid-cols-3">
          {steps.map((step) => (
            <div
              key={step.step}
              className="border-b border-border p-6 last:border-b-0 md:border-b-0 md:border-l md:first:border-l-0 md:p-8"
            >
              <span className="font-heading text-4xl font-semibold leading-none tracking-[-0.02em] text-foreground/45">
                {step.step}
              </span>
              <h3 className="mt-6 font-heading text-xl font-medium text-foreground">
                {step.title}
              </h3>
              <p className="mt-2 max-w-[34ch] text-sm leading-relaxed text-muted-foreground">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
