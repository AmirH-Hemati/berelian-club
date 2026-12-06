import { useQuery } from "@tanstack/react-query";
import { getMyActiveRequests } from "../services/requestServices";

export const useMyActiveRequests = () => {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["my-active-requests"],
    queryFn: getMyActiveRequests,
    retry: false,
  });

  return {
    requests: data ?? [],
    isLoading,
    isError,
    error,
  };
};
