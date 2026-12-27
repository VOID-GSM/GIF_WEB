import ProfileSummaryCard from "./ProfileSummaryCard";
import DeadlineCountdownCard from "./DeadlineCountdownCard";
import ScheduleTimelineCard from "./ScheduleTimelineCard";

export default function RightSidebar() {
  return (
    <aside className="hidden w-[320px] shrink-0 flex-col gap-4 py-10 min-[1280px]:flex">
      <ProfileSummaryCard />
      <DeadlineCountdownCard />
      <ScheduleTimelineCard />
    </aside>
  );
}
