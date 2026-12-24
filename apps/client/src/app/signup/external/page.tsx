import { Suspense } from "react";

import ExternalSignupView from "@/views/signup/ui/ExternalSignupView";

export default function ExternalSignupPage() {
  return (
    <Suspense>
      <ExternalSignupView />
    </Suspense>
  );
}
