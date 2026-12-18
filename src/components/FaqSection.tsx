import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import type { FaqItem } from "@/lib/types";

interface FaqSectionProps {
  faqs: FaqItem[];
}

export function FaqSection({ faqs }: FaqSectionProps) {
  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="bg-white py-20 sm:py-24"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8E6B23]">
            Essential Information
          </p>
          <h2
            id="faq-heading"
            className="mt-2 font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#141416]"
          >
            Frequently Asked Questions
          </h2>
          <p className="mt-3 text-sm text-[#52525B]">
            Quick answers about reservations, dietary preferences, lunch specials, and our
            Dorobanți location.
          </p>
        </div>

        <Accordion type="single" defaultValue={faqs[0] ? `faq-${faqs[0].id}` : undefined} className="mt-10">
          {faqs.map((item) => (
            <AccordionItem key={item.id} value={`faq-${item.id}`}>
              <AccordionTrigger>{item.question}</AccordionTrigger>
              <AccordionContent>{item.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
