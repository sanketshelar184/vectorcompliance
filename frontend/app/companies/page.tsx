"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Building2,
  Plus,
  Search,
} from "lucide-react";

import AppShell from "@/components/layout/AppShell";
import CompanyCard from "@/components/companies/CompanyCard";
import CreateCompanyDialog from "@/components/companies/CreateCompanyDialog";
import CompaniesHeader from "@/components/companies/CompaniesHeader";
import CompanyStats from "@/components/companies/CompanyStats";

import { getCompanies } from "@/services/company";

interface Company {
  id: number;
  name: string;
  industry?: string;
  country?: string;
}

export default function CompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    loadCompanies();
  }, []);

  async function loadCompanies() {
    setLoading(true);

    try {
      const data = await getCompanies();

      setCompanies(
        Array.isArray(data)
          ? data
          : []
      );
    } catch (error) {
      console.error(
        "Failed to load companies:",
        error
      );

      setCompanies([]);
    } finally {
      setLoading(false);
    }
  }

  const filteredCompanies = useMemo(() => {
    const query = search
      .trim()
      .toLowerCase();

    if (!query) {
      return companies;
    }

    return companies.filter((company) => {
      return (
        company.name
          .toLowerCase()
          .includes(query) ||
        (company.industry ?? "")
          .toLowerCase()
          .includes(query) ||
        (company.country ?? "")
          .toLowerCase()
          .includes(query)
      );
    });
  }, [companies, search]);

  return (
    <AppShell>
      <div className="space-y-8">
        <CompaniesHeader />

        <CompanyStats
          totalCompanies={companies.length}
          activeCompanies={companies.length}
          totalDocuments={0}
          averageCompliance={0}
        />

        <section className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-xl">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search companies by name, industry or country..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-12 pr-4 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
            />
          </div>

          <CreateCompanyDialog
            onCreated={loadCompanies}
          />
        </section>

        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
          <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 p-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Organization Directory
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Showing {filteredCompanies.length} of{" "}
                {companies.length} companies
              </p>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
              <Building2 size={21} />
            </div>
          </div>

          <div className="p-6">
            {loading ? (
              <div className="py-16 text-center">
                <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />

                <p className="mt-4 text-sm text-slate-500">
                  Loading companies...
                </p>
              </div>
            ) : filteredCompanies.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center">
                <Building2
                  size={46}
                  className="mx-auto text-slate-300"
                />

                <h3 className="mt-4 text-lg font-semibold text-slate-900">
                  {companies.length === 0
                    ? "No companies created"
                    : "No matching companies"}
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  {companies.length === 0
                    ? "Create your first company to start managing compliance."
                    : "Try a different company name, industry or country."}
                </p>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {filteredCompanies.map((company) => (
                  <CompanyCard
                    key={company.id}
                    company={company}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </AppShell>
  );
}