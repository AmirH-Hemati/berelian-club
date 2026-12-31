import Spinner from "@/components/spinner/Spinner";
import AppointmentsHeader from "@/features/account/appointments/components/AppointmentsHeader";
import AppointmentsTable from "@/features/account/appointments/components/AppointmentsTable";
import { Suspense } from "react";

export default function Page() {
  return ( 
    <div className="mt-4 space-y-4">
        <AppointmentsHeader />
     
        <Suspense fallback={<Spinner />}>
          <AppointmentsTable />
        </Suspense>
    </div>
  );
}
