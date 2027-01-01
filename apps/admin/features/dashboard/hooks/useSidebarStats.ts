import { useQuery } from "@tanstack/react-query";
import {  getSidebarStats } from "../services/dashboardServices";

export function useAdminDashboard() {
  const {
    data: sidebarStats,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["sidebarStats"],
    queryFn: getSidebarStats,
  });

  return {
    sidebarStats,
    isLoading,
    isError,
    error,
    refetch,
  };
}

