"use client";

import AdminStats from "./AdminStats";

import AppointmentList from "@/features/appointments/components/AppointmentList";
import { useRecentAppointments } from "@/features/appointments/hooks/useRecentAppointments";

import RequestList from "@/features/requests/components/RequestList";
import { useRecentRequests } from "@/features/requests/hooks/useRecentRequests";

import { useAdminDashboard } from "../hooks/useAdminDashboard";

import SmsStatusOverview from "./SmsStatusOverview";
import ZohalWalletCard from "./ZohalWalletCard";
import { CalendarDays } from "lucide-react";
import ActivityChart from "./ActivityChart";

export default function AdminDashboard() {
  const { dashboard, isLoading, refetch } = useAdminDashboard();

  const {
    requests,
    isLoading: isLoadingRequests,
    isError: isErrorRequests,
    refetch: refetchRequests,
  } = useRecentRequests();

  const {
    appointments,
    isLoading: isLoadingAppointments,
    isError: isErrorAppointments,
    refetch: refetchAppointments,
  } = useRecentAppointments();

  const smsDashboard = dashboard?.smsDashboard;

  return (
    <main dir="rtl" className="space-y-6 pb-6">
      {/* Dashboard Header */}
      <div
        dir="rtl"
        className="flex flex-wrap items-center justify-between gap-3"
      >
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight">داشبورد مدیریت</h1>

          <p className="  text-200   text-muted-foreground">
            نمای کلی وضعیت مجموعه برلیان
          </p>
        </div>

        <div className="flex items-center gap-2.5 rounded-xl border border-primary/15 bg-primary/5 px-3.5 py-2">
          <CalendarDays className="size-4 text-primary" />

          <span className="  text-200   font-medium text-foreground">
            {new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
              timeZone: "Asia/Tehran",
            }).format(new Date())}
          </span>
        </div>
      </div>

      {/* Main Statistics */}
      <AdminStats stats={dashboard?.stats} isLoading={isLoading} />

      <ActivityChart
        appointments={dashboard?.activityChart?.appointments}
        requests={dashboard?.activityChart?.requests}
        isLoading={isLoading}
      />
      {/* Recent Activities */}
      <section className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
        <RequestList
          requests={requests}
          isLoading={isLoadingRequests}
          isError={isErrorRequests}
          refetch={refetchRequests}
          title="درخواست‌های اخیر"
        />

        <AppointmentList
          appointments={appointments}
          isLoading={isLoadingAppointments}
          isError={isErrorAppointments}
          refetch={refetchAppointments}
          title="نوبت‌های اخیر"
        />
      </section>

      {/* Financial & SMS Status */}
      <section className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
        <ZohalWalletCard
          balance={dashboard?.walletBalance ?? null}
          isLoading={isLoading}
          isRefreshing={isLoading}
          onRefresh={() => refetch()}
        />

        <SmsStatusOverview
          balance={smsDashboard?.account?.balance ?? null}
          sent={smsDashboard?.stats?.sent ?? 0}
          failed={smsDashboard?.stats?.failed ?? 0}
          pending={
            (smsDashboard?.stats?.queued ?? 0) +
            (smsDashboard?.stats?.processing ?? 0)
          }
          connectionStatus={
            smsDashboard?.account?.connectionStatus ?? "unknown"
          }
          isLoading={isLoading}
          onRefresh={() => refetch()}
        />
      </section>
    </main>
  );
}
