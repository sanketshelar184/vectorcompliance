"use client";

import Link from "next/link";
import {
  ArrowRight,
  Building2,
  MapPin,
} from "lucide-react";

interface CompanyCardProps {
  company: {
    id: number;
    name: string;
    industry?: string;
    country?: string;
  };
}

export default function CompanyCard({
  company,
}: CompanyCardProps) {
  return (
    <div className="group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl">

      <div className="h-2 bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600" />

      <div className="p-6">

        <div className="flex items-start gap-4">

          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-100 text-blue-700 transition group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white">

            <Building2 size={25} />

          </div>

          <div className="min-w-0">

            <h3 className="truncate text-xl font-bold text-slate-900">
              {company.name}
            </h3>

            <p className="mt-1 text-sm font-medium text-slate-500">
              {company.industry ?? "Industry not specified"}
            </p>

          </div>

        </div>

        <div className="mt-6 flex items-center gap-2 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600">

          <MapPin
            size={17}
            className="text-slate-400"
          />

          <span>
            {company.country ?? "Country not specified"}
          </span>

        </div>

        <div className="mt-6 border-t border-slate-100 pt-5">

          <Link
            href={`/companies/${company.id}`}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition-all hover:bg-blue-600"
          >
            Open Workspace

            <ArrowRight
              size={17}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>

        </div>

      </div>

    </div>
  );
}