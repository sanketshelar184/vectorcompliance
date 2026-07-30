"use client";

import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import PlanBanner from "../billing/PlanBanner";
import ComplianceNotice from "./ComplianceNotice";

export default function AppShell({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-gray-50 transition-colors">
      <Sidebar />
      <main className="flex-1 overflow-x-hidden">
        <Navbar />
        <div className="mx-auto w-full max-w-[1600px] px-4 py-5 md:px-6 lg:px-8">
          <PlanBanner />
          <ComplianceNotice />
          {children}
        </div>
      </main>
    </div>
  );
}
