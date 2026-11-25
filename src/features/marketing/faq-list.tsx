import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useT } from "#i18n";

export function FaqList({ items }: { items: readonly (readonly [string, string])[] }) {
  const tr = useT();
  return (
    <Accordion type="single" collapsible>
      {items.map(([question, answer]) => (
        <AccordionItem key={question} value={question}>
          <AccordionTrigger className="py-5 font-heading text-lg font-semibold">{tr(question)}</AccordionTrigger>
          <AccordionContent className="pb-5 text-base text-muted-foreground">{tr(answer)}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
