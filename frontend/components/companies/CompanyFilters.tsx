"use client";

import {
  Search,
  Filter,
} from "lucide-react";

export default function CompanyFilters() {
  return (
    <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

      <div className="grid gap-4 lg:grid-cols-4">

        {/* Search */}

        <div className="relative lg:col-span-2">

          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            placeholder="Search companies..."
            className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />

        </div>

        {/* Industry */}

        <select className="rounded-xl border border-slate-200 px-4 py-3">

          <option>All Industries</option>

          <option>Manufacturing</option>

          <option>Finance</option>

          <option>Healthcare</option>

          <option>Technology</option>

        </select>

        {/* Country */}

        <select className="rounded-xl border border-slate-200 px-4 py-3">

          <option>All Countries</option>

          <option>India</option>

          <option>USA</option>

          <option>Germany</option>

        </select>

      </div>

    </div>
  );
}