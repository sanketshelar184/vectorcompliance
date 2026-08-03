"use client";

import { useEffect, useState } from "react";

import AppShell from "@/components/layout/AppShell";
import ComplianceBreakdown from "@/components/dashboard/ComplianceBreakdown";
import SectionCard from "@/components/common/SectionCard";
import ComplianceChart from "@/components/dashboard/ComplianceChart";
import { getDashboardStats } from "@/services/dashboard";
import HeroSection from "@/components/dashboard/HeroSection";
import QuickActions from "@/components/dashboard/QuickActions";
import OrganizationHealth from "@/components/dashboard/OrganizationHealth";
import ActivityTimeline from "@/components/dashboard/ActivityTimeline";
import ComplianceOverview from "@/components/dashboard/ComplianceOverview";
import AIInsights from "@/components/dashboard/AIInsights";
import { useCompany } from "@/context/CompanyContext";
import ExecutiveOverview from "@/components/dashboard/ExecutiveOverview";
import ActivityCard from "@/components/common/ActivityCard";
import AuthGuard from "@/components/auth/AuthGuard";
import {
  FileText,
} from "lucide-react";

export default function Home() {
  const { company, companies } = useCompany();
  const emptyStats = {
    companies: 0,
    documents: 0,
    questions: 0,
    storage: 0,
    average_score: 0,
    high_risk: 0,
    medium_risk: 0,
    low_risk: 0,
    recent_documents: [] as {
      id: number;
      filename: string;
      uploaded_at: string;
      score: number;
    }[],
    top_risk_documents: [] as {
      id: number;
      filename: string;
      score: number;
    }[],
  };

  const [stats, setStats] = useState(emptyStats);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          return;
        }

        if (!company) {
          setStats(emptyStats);
          return;
        }

        const companyStats =
          await getDashboardStats(company.id);
        const data = {
          ...companyStats,
          // Accessible companies already come from CompanyContext. The
          // company dashboard endpoint intentionally returns only metrics
          // for the selected company.
          companies: companies.length,
          documents: companyStats.total_documents,
        };
        setStats((prev) => ({
          ...prev,
          ...data,
        }));
      } catch (error) {
        console.error("Dashboard Error:", error);
      }
    };

    loadStats();
  }, [company, companies.length]);

  // Safely calculate lengths in case backend returns arrays instead of numbers
  const companyCount = Array.isArray(stats.companies) ? stats.companies.length : stats.companies;
  const documentCount = Array.isArray(stats.documents) ? stats.documents.length : stats.documents;

  return (
    <AuthGuard>
      <AppShell>
      <HeroSection
        companies={companyCount}
        documents={documentCount}
        compliance={stats.average_score}
        risks={
          stats.high_risk +
          stats.medium_risk +
          stats.low_risk
        }
      />
      <QuickActions />
      
      <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-2">
      <ComplianceOverview
        score={stats.average_score}
        grade={
          stats.average_score >= 90
            ? "A+"
            : stats.average_score >= 80
            ? "A"
            : stats.average_score >= 70
            ? "B"
            : stats.average_score >= 60
            ? "C"
            : "D"
        }
      />
     
     <AIInsights
      documents={documentCount}
      frameworks={companyCount}
      risks={
        stats.high_risk +
        stats.medium_risk +
        stats.low_risk
      }
      audits={stats.companies}
    />
    </div>

    <div className="mt-8">
      <ComplianceBreakdown
        documents={documentCount}
        controls={stats.companies}
        evidence={
          stats.recent_documents.filter(
            (d) => d.score >= 80
          ).length
        }
        risk={stats.high_risk}
        framework={companyCount}
      />
    </div>

    <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-2">
      <OrganizationHealth
        score={stats.average_score}
        grade={
          stats.average_score >= 90
            ? "A+"
            : stats.average_score >= 80
            ? "A"
            : stats.average_score >= 70
            ? "B"
            : stats.average_score >= 60
            ? "C"
            : "D"
        }
        highRisk={stats.high_risk}
        pendingEvidence={
          stats.recent_documents.filter(
            (d) => d.score < 80
          ).length
        }
      />

      <ExecutiveOverview
        averageScore={stats.average_score}
        verifiedEvidence={
          stats.recent_documents.filter(
            (d) => d.score >= 80
          ).length
        }
        pendingEvidence={
          stats.recent_documents.filter(
            (d) => d.score < 80
          ).length
        }
        highRisk={stats.high_risk}
      />
    </div>

    <div className="mt-8">
      <ComplianceChart
        high={stats.high_risk}
        medium={stats.medium_risk}
        low={stats.low_risk}
      />
    </div>

    <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-2">
      <ActivityTimeline
        activities={stats.recent_documents.map((doc) => ({
          id: doc.id,
          title: doc.filename,
          time: new Date(
            doc.uploaded_at
          ).toLocaleDateString(),
          type: "upload",
        }))}
      />

      <SectionCard title="Top Risk Documents">
        {stats.top_risk_documents.length === 0 ? (
          <p className="text-gray-500">
            No documents available.
          </p>
        ) : (
          stats.top_risk_documents.map((doc) => (
            <ActivityCard
              key={doc.id}
              title={doc.filename}
              subtitle={`Compliance Score: ${doc.score}%`}
              icon={FileText}
            />
          ))
        )}
      </SectionCard>
    </div>
    </AppShell>
    </AuthGuard>
    );
    }
