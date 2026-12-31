import { Suspense } from "react";
import { Spinner } from "@repo/ui";
import LearningHeader from "@/features/account/learning/components/LearningHeader";
import LearningTable from "@/features/account/learning/components/LearningTable";

export default function LearningPage() {
  return (
    <div className="mt-4 space-y-4">
      <LearningHeader />

      <Suspense fallback={<Spinner />}>
        <LearningTable />
      </Suspense>
    </div>
  );
}
