"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

import AuthGuard from "@/components/auth/AuthGuard";
import AppShell from "@/components/layout/AppShell";
import CompanyTabs from "@/components/companies/CompanyTabs";
import { getCompany } from "@/services/company";

export default function CompanyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const params = useParams();
  const companyId = String(params.companyId);

  const [loading, setLoading] = useState(true);
  const [companyExists, setCompanyExists] =
    useState(false);

  useEffect(() => {
    async function loadCompany() {
      try {
        await getCompany(Number(companyId));
        setCompanyExists(true);
      } catch (error) {
        console.error(
          "Failed to load company:",
          error
        );

        setCompanyExists(false);
      } finally {
        setLoading(false);
      }
    }

    if (companyId) {
      loadCompany();
    }
  }, [companyId]);

  return (
    <AuthGuard>
      <AppShell>
        {loading ? (
          <div className="flex min-h-[420px] items-center justify-center">
            <div className="text-center">
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />

              <p className="mt-4 text-sm font-medium text-slate-500">
                Loading company...
              </p>
            </div>
          </div>
        ) : !companyExists ? (
          <div className="rounded-3xl border border-red-200 bg-red-50 p-10 text-center">
            <h2 className="text-xl font-bold text-red-800">
              Company not found
            </h2>

            <p className="mt-2 text-sm text-red-600">
              The requested company could not be loaded.
            </p>
          </div>
        ) : (
          <>
            <CompanyTabs companyId={companyId} />

            <main className="mt-6">
              {children}
            </main>
          </>
        )}
      </AppShell>
    </AuthGuard>
  );
}