"use client";

import AdminStats from "./AdminStats";
import AppointmentList from "@/features/appointments/components/AppointmentList";
import { useRecentAppointments } from "@/features/appointments/hooks/useRecentAppointments";
import NotificationsList from "@/features/notifications/components/NotificationsList";
import RequestList from "@/features/requests/components/RequestList";
import { useRecentRequests } from "@/features/requests/hooks/useRecentRequests";
import { useAdminDashboard } from "../hooks/useAdminDashboard";
import ActivityChart from "./ActivityChart";
import PerformanceChart from "./PerformanceCard";
import SmsStatusOverview from "./SmsStatusOverview";
import { RemindersGrid } from "@/features/reminders/components/RemindersGrid";
import ZohalWalletCard from "./ZohalWalletCard";

export default function AdminDashboard() {
  const { dashboard, isLoading, isError, refetch } = useAdminDashboard();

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
    <div className="mb-6 space-y-6">
      <AdminStats stats={dashboard?.stats} isLoading={isLoading} />

      <SmsStatusOverview
        balance={smsDashboard?.account?.balance ?? null}
        sent={smsDashboard?.stats?.sent ?? 0}
        failed={smsDashboard?.stats?.failed ?? 0}
        pending={
          (smsDashboard?.stats?.queued ?? 0) +
          (smsDashboard?.stats?.processing ?? 0)
        }
        connectionStatus={smsDashboard?.account?.connectionStatus ?? "unknown"}
        isLoading={isLoading}
        onRefresh={() => refetch()}
      />

      <ZohalWalletCard
        balance={dashboard?.walletBalance ?? null}
        isLoading={isLoading}
        isRefreshing={isLoading}
        onRefresh={() => refetch()}
      />

      <RemindersGrid />

      <ActivityChart
        requests={dashboard?.activityChart?.requests}
        appointments={dashboard?.activityChart?.appointments}
        isLoading={isLoading}
      />

      <PerformanceChart
        receptionPerformance={dashboard?.receptionPerformance}
        consultantPerformance={dashboard?.consultantPerformance}
        isLoading={isLoading}
      />

      <div className="grid grid-cols-1 gap-4 text-right lg:grid-cols-2 2xl:grid-cols-3">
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
      </div>
    </div>
  );
}
