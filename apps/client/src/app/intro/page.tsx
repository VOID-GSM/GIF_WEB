import { LandingView } from "@repo/ui";

import { PUBLIC_HOME_PATH } from "@/shared/constants";

export default function IntroPage() {
  return (
    <LandingView
      signinHref="/signin"
      projectsHref={PUBLIC_HOME_PATH}
      voteHref="/vote"
    />
  );
}
