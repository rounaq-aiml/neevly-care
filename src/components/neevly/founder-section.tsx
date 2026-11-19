import founder from "@/assets/founder.png.asset.json";
import { useReveal } from "@/hooks/use-reveal";
import { BRAND_NAME, FOUNDER_NAME, FOUNDER_TITLE } from "./brand";

export function FounderSection() {
  const { ref, visible } = useReveal<HTMLDivElement>(0.25);
  return (
    <section id="founder" className="scroll-mt-16 bg-beige py-24 md:py-32">
      <div
        ref={ref}
        data-visible={visible}
        className="reveal mx-auto grid max-w-6xl items-center gap-14 px-5 md:grid-cols-[minmax(0,380px)_1fr] md:px-8"
      >
        <figure className="mx-auto w-full max-w-sm rotate-[-1.5deg] rounded-sm border-2 border-espresso bg-beige-deep p-4 shadow-lift">
          <div className="overflow-hidden border border-espresso">
            <img
              src={founder.url}
              alt={`${FOUNDER_NAME}, ${FOUNDER_TITLE} of ${BRAND_NAME}`}
              width={1434}
              height={1912}
              loading="lazy"
              className="aspect-[4/5] w-full object-cover object-top"
            />
          </div>
          <figcaption className="pt-4 text-center">
            <span className="block font-display text-xl font-semibold">{FOUNDER_NAME}</span>
            <span className="eyebrow">
              {FOUNDER_TITLE}, {BRAND_NAME}
            </span>
          </figcaption>
        </figure>

        <div>
          <p className="eyebrow">The founder's vision</p>
          <blockquote className="mt-6 font-display text-3xl font-medium leading-snug md:text-4xl">
            <span className="text-bronze">“</span>Built to give every family a safe, dignified, and
            breach-proof way to care for the people they love.<span className="text-bronze">”</span>
          </blockquote>
          <p className="mt-8 max-w-xl text-lg leading-relaxed text-espresso-soft">
            Neevly began with a simple worry: the most important details about the people we look
            after are scattered across chats, notebooks and memory. They deserve a home that is
            clear enough for a grandparent and private enough for anyone.
          </p>
        </div>
      </div>
    </section>
  );
}
