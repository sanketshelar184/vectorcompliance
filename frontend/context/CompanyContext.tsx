"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import { usePathname } from "next/navigation";

import { getToken } from "@/lib/auth";
import { getCompanies } from "@/services/company";

type Company = {
  id: number;
  name: string;
};

type CompanyContextType = {
  company: Company | null;
  companies: Company[];
  setCompany: (company: Company) => void;
  reloadCompanies: () => Promise<void>;
  loading: boolean;
};

const CompanyContext =
  createContext<CompanyContextType | null>(null);

export function CompanyProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isAuthRoute =
    pathname.startsWith("/login") ||
    pathname.startsWith("/register");

  const [companies, setCompanies] = useState<
    Company[]
  >([]);

  const [company, setCompanyState] =
    useState<Company | null>(null);

  const [loading, setLoading] = useState(true);

  const reloadCompanies =
    useCallback(async () => {
      const token = getToken();

      if (!token) {
        setCompanies([]);
        setCompanyState(null);
        localStorage.removeItem("companyId");
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        const data = await getCompanies();

        const companyArray: Company[] =
          Array.isArray(data) ? data : [];

        setCompanies(companyArray);

        if (companyArray.length === 0) {
          setCompanyState(null);
          localStorage.removeItem("companyId");
          return;
        }

        const savedCompanyId =
          localStorage.getItem("companyId");

        const savedCompany = savedCompanyId
          ? companyArray.find(
              (item) =>
                item.id === Number(savedCompanyId)
            )
          : undefined;

        const selectedCompany =
          savedCompany ?? companyArray[0];

        if (!selectedCompany) {
          setCompanyState(null);
          localStorage.removeItem("companyId");
          return;
        }

        setCompanyState(selectedCompany);

        localStorage.setItem(
          "companyId",
          String(selectedCompany.id)
        );
      } catch (error) {
        console.error(
          "Failed to load companies:",
          error
        );

        setCompanies([]);
        setCompanyState(null);
        localStorage.removeItem("companyId");
      } finally {
        setLoading(false);
      }
    }, []);

  useEffect(() => {
    if (isAuthRoute) {
      setCompanies([]);
      setCompanyState(null);
      setLoading(false);
      return;
    }

    reloadCompanies();
  }, [pathname, reloadCompanies, isAuthRoute]);

  function selectCompany(
    selectedCompany: Company
  ) {
    const existingCompany = companies.find(
      (item) =>
        item.id === selectedCompany.id
    );

    if (!existingCompany) {
      console.error(
        "Cannot select a company that does not belong to the current user."
      );

      return;
    }

    localStorage.setItem(
      "companyId",
      String(existingCompany.id)
    );

    setCompanyState(existingCompany);
  }

  return (
    <CompanyContext.Provider
      value={{
        company,
        companies,
        setCompany: selectCompany,
        reloadCompanies,
        loading,
      }}
    >
      {children}
    </CompanyContext.Provider>
  );
}

export function useCompany() {
  const context = useContext(CompanyContext);

  if (!context) {
    throw new Error(
      "useCompany must be used inside CompanyProvider"
    );
  }

  return context;
}
