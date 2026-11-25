import Form from "next/form";
import { SearchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "#i18n";

/** Compact search used on the home page. */
export function JobSearchForm() {
  const tr = useT();
  return (
    <Form action="/jobs" role="search" className="flex max-w-lg items-center gap-2 rounded-full bg-white p-1.5 pl-5 shadow-lg">
      <label htmlFor="home-search" className="sr-only">{tr("Search jobs")}</label>
      <input
        id="home-search"
        name="q"
        type="search"
        placeholder={tr("Job title, company or place")}
        className="h-11 min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground"
      />
      <Button type="submit" variant="accent" className="h-11 min-w-11 rounded-full px-3.5 sm:px-5 text-base">
        <SearchIcon aria-hidden />
        <span className="max-sm:sr-only">{tr("Search")}</span>
      </Button>
    </Form>
  );
}
