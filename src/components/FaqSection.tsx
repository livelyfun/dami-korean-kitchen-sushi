import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { CinemaReveal } from "@/components/motion/CinemaReveal";
import type { FaqItem } from "@/lib/types";

interface FaqSectionProps {
  faqs: FaqItem[];
}

export function FaqSection({ faqs }: FaqSectionProps) {
  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="cinema-defer border-t border-[#E8C476]/14 bg-[#070709] py-20 sm:py-24"
    >
      <CinemaReveal className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#E8C476]">
            Essential Information · EN &amp; RO
          </p>
          <h2
            id="faq-heading"
            className="mt-2 font-serif text-3xl sm:text-5xl font-semibold tracking-tight text-[#F5F1E8]"
          >
            Frequently Asked Questions
          </h2>
          <p className="mt-3 text-sm text-[#A1A1AA]">
            Direct answers about reservations, dietary preferences, weekday lunch
            specials, and finding us in Dorobanți / Piața Victoriei.
          </p>
        </div>

        <Accordion
          type="single"
          defaultValue={faqs[0] ? `faq-${faqs[0].id}` : undefined}
          className="mt-10 border-white/12 divide-white/10"
        >
          {faqs.map((item) => (
            <AccordionItem key={item.id} value={`faq-${item.id}`}>
              <AccordionTrigger className="text-[#F5F1E8] hover:text-[#F5D993]">
                {item.question}
              </AccordionTrigger>
              <AccordionContent className="text-[#A1A1AA]">
                {item.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </CinemaReveal>
    </section>
  );
}
