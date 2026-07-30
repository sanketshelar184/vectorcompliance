"use client";

import { useCompany } from "@/context/CompanyContext";

export default function CompanySwitcher() {
  const {
    company,
    companies,
    setCompany,
  } = useCompany();

  return (
    <select
      value={company?.id ?? ""}
      onChange={(e) => {
        const selected = companies.find(
          (c) => c.id === Number(e.target.value)
        );

        if (selected) {
          setCompany(selected);
        }
      }}
      className="
        h-10
        min-w-[180px]
        rounded-lg
        border
        border-slate-200
        bg-white
        px-3
        text-sm
        font-medium
        text-slate-700
        shadow-sm
        outline-none
        transition
        hover:border-slate-300
        focus:border-blue-500
        focus:ring-2
        focus:ring-blue-100
      "
    >
      {companies.length === 0 ? (
        <option value="">No Company</option>
      ) : (
        companies.map((company) => (
          <option
            key={company.id}
            value={company.id}
          >
            {company.name}
          </option>
        ))
      )}
    </select>
  );
}