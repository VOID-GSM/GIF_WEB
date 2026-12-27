import { Suspense } from "react";

import StudentTermsView from "@/views/signup/ui/StudentTermsView";

export default function StudentTermsPage() {
  return (
    <Suspense>
      <StudentTermsView />
    </Suspense>
  );
}
