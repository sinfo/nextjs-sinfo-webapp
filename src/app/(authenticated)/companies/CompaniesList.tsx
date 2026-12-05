"use client";

import GridList from "@/components/GridList";
import { CompanyTile } from "@/components/company";
import { NoResults, SearchBar, useSearchFilters } from "@/components/search";
import { companySearchable, matchesSearch } from "@/utils/search";
import { useMemo } from "react";

interface CompaniesListProps {
  companies: Company[];
}

export default function CompaniesList({ companies }: CompaniesListProps) {
  const search = useSearchFilters();

  const searchableCompanies = useMemo(
    () => companies.map((c) => ({ company: c, ...companySearchable(c) })),
    [companies],
  );

  const filteredCompanies = useMemo(
    () =>
      searchableCompanies
        .filter((c) => matchesSearch(c, search.filters))
        .map((c) => c.company),
    [searchableCompanies, search.filters],
  );

  return (
    <>
      <SearchBar
        search={search}
        placeholder="Search companies"
        resultCount={filteredCompanies.length}
      />
      <GridList title="Companies">
        {filteredCompanies.length === 0 && (
          <NoResults
            search={search}
            items={searchableCompanies}
            emptyMessage="No companies found"
          />
        )}
        {filteredCompanies.map((c) => (
          <CompanyTile key={c.id} company={c} />
        ))}
      </GridList>
    </>
  );
}
