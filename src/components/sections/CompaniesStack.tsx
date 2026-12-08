import { CompaniesChapters } from "@/components/sections/CompaniesChapters";

export function CompaniesStack() {
  return (
    <section
      id="companies"
      aria-labelledby="companies-heading"
      className="relative z-10 bg-transparent"
    >
      <CompaniesChapters />
    </section>
  );
}
