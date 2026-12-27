"use client";

import { useState, type ReactNode } from "react";
import { getVotePhase, type VotePhase } from "@repo/ui";

import {
  useGetAwardSettings,
  usePatchAwardSettings,
  type AwardSetting,
  type AwardSettingToggleKey,
} from "@/entities/award";
import { useGetMyInfo } from "@/entities/mypage";

import { canManageAwardSettings } from "./permissions";
import VoteTabNav from "./VoteTabNav";

const PHASE_LABEL: Record<VotePhase, string> = {
  unscheduled: "기간 미설정",
  upcoming: "시작 전",
  open: "투표 중",
  ended: "투표 종료",
};

const PHASE_STYLE: Record<VotePhase, string> = {
  unscheduled: "bg-gray-100 text-gray-600",
  upcoming: "bg-yellow-50 text-yellow-800",
  open: "bg-green-50 text-green-700",
  ended: "bg-red-50 text-red-700",
};

// 인기상·워스트상 투표 설정 (MASTER). 운영 기준이 정해지지 않아 모두 설정으로 조절한다.
export default function VoteSettingsView() {
  const { data: myInfo, isPending: isMyInfoPending } = useGetMyInfo();
  const isMaster = canManageAwardSettings(myInfo);
  const { data, isPending, isError } = useGetAwardSettings({ enabled: isMaster });

  return (
    <div className="min-h-dvh w-full bg-background">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6 md:px-12 md:py-14">
        <VoteTabNav />

        {isMyInfoPending ? (
          <p className="text-gray-500">불러오는 중...</p>
        ) : !isMaster ? (
          <p className="pt-20 text-center text-gray-500">
            투표 설정은 아이디어 페스티벌 담당(MASTER)만 바꿀 수 있습니다.
          </p>
        ) : isPending ? (
          <p className="text-gray-500">불러오는 중...</p>
        ) : isError ? (
          <p className="pt-20 text-center text-gray-500">
            투표 설정을 불러오지 못했습니다.
          </p>
        ) : (
          <SettingsForm setting={data} />
        )}
      </div>
    </div>
  );
}

function SettingsForm({ setting }: { setting: AwardSetting }) {
  const { mutate: patch, isPending } = usePatchAwardSettings();
  const phase = getVotePhase(setting.startAt, setting.endAt, setting.isOpen);
  const isEnded = phase === "ended";

  const toggle = (key: AwardSettingToggleKey) => (checked: boolean) =>
    patch({ [key]: checked });

  // 결과 공개는 투표가 끝난 뒤에만 켤 수 있다. 이미 켜져 있으면 끌 수는 있다.
  const publishLocked = (published: boolean) => !isEnded && !published;

  return (
    <div className="flex w-full max-w-[720px] flex-col gap-6">
      <SettingSection title="투표자">
        <ToggleRow
          label="학생"
          checked={setting.studentEnabled}
          disabled={isPending}
          onChange={toggle("studentEnabled")}
        />
        <ToggleRow
          label="선생님"
          checked={setting.teacherEnabled}
          disabled={isPending}
          onChange={toggle("teacherEnabled")}
        />
        <ToggleRow
          label="외부인"
          description="이름·휴대전화번호 입력을 마친 외부 사용자만 투표할 수 있습니다."
          checked={setting.externalEnabled}
          disabled={isPending}
          onChange={toggle("externalEnabled")}
        />
        <p className="text-[12px] text-gray-500">
          투표자 유형을 꺼도 그 유형이 이미 한 표는 결과에 그대로 셉니다.
        </p>
      </SettingSection>

      <SettingSection title="상">
        <ToggleRow
          label="워스트상 사용"
          description="끄면 투표 화면에서 워스트상 탭이 사라집니다."
          checked={setting.worstEnabled}
          disabled={isPending}
          onChange={toggle("worstEnabled")}
        />
      </SettingSection>

      <SettingSection
        title="투표 기간"
        badge={
          <span
            className={`rounded-full px-2.5 py-0.5 text-[12px] font-medium ${PHASE_STYLE[phase]}`}
          >
            {PHASE_LABEL[phase]}
          </span>
        }
      >
        <PeriodForm
          // 저장 직후 값으로 입력을 다시 채운다.
          key={`${setting.startAt}-${setting.endAt}`}
          setting={setting}
          isPending={isPending}
          onSave={(period) => patch(period)}
        />
      </SettingSection>

      <SettingSection title="결과 공개">
        <ToggleRow
          label="인기상 공개"
          description="등수 페이지에 인기상 수상팀을 보여줍니다. 본상 순위 공지 후에 노출됩니다."
          checked={setting.popularPublished}
          disabled={isPending || publishLocked(setting.popularPublished)}
          onChange={toggle("popularPublished")}
        />
        <ToggleRow
          label="워스트상 공개"
          checked={setting.worstPublished}
          disabled={isPending || publishLocked(setting.worstPublished)}
          onChange={toggle("worstPublished")}
        />
        <ToggleRow
          label="득표수 공개"
          description="끄면 공개된 수상팀의 득표수·득표율을 숨깁니다."
          checked={setting.showVoteCount}
          disabled={isPending}
          onChange={toggle("showVoteCount")}
        />
        {!isEnded && (
          <p className="text-[12px] text-gray-500">
            결과 공개는 투표가 끝난 뒤에만 켤 수 있습니다.
          </p>
        )}
      </SettingSection>
    </div>
  );
}

// datetime-local 값(yyyy-MM-ddTHH:mm) ↔ 서버 KST LocalDateTime(yyyy-MM-ddTHH:mm:ss)
const toInputValue = (value: string | null) => value?.slice(0, 16) ?? "";
const toServerValue = (value: string) => `${value}:00`;

function PeriodForm({
  setting,
  isPending,
  onSave,
}: {
  setting: AwardSetting;
  isPending: boolean;
  onSave: (period: { startAt: string; endAt: string }) => void;
}) {
  const [startAt, setStartAt] = useState(toInputValue(setting.startAt));
  const [endAt, setEndAt] = useState(toInputValue(setting.endAt));

  const isChanged =
    startAt !== toInputValue(setting.startAt) ||
    endAt !== toInputValue(setting.endAt);
  // 문자열 형식이 같아 사전순 비교가 시각 비교와 같다.
  const isInvalid = !startAt || !endAt || startAt >= endAt;

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (isInvalid) return;
        onSave({ startAt: toServerValue(startAt), endAt: toServerValue(endAt) });
      }}
    >
      <div className="flex flex-col gap-3 sm:flex-row">
        <DateTimeField label="시작" value={startAt} onChange={setStartAt} />
        <DateTimeField label="종료" value={endAt} onChange={setEndAt} />
      </div>
      <p className="text-[12px] text-gray-500">
        시작·종료 시각을 포함하며 한국 시간 기준입니다. 투표를 일찍 닫으려면 종료
        시각을 지금보다 이전으로 바꿔 주세요.
      </p>
      {startAt && endAt && startAt >= endAt && (
        <p className="text-[12px] text-red-600">
          시작 시각은 종료 시각보다 이전이어야 합니다.
        </p>
      )}
      <button
        type="submit"
        disabled={isPending || !isChanged || isInvalid}
        className="w-fit cursor-pointer rounded-[10px] bg-yellow-600 px-5 py-2 text-sm font-semibold text-gray-900 transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
      >
        기간 저장
      </button>
    </form>
  );
}

function DateTimeField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="flex flex-1 flex-col gap-1 text-[13px] font-medium text-gray-600">
      {label}
      <input
        type="datetime-local"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="rounded-[10px] border border-gray-200 bg-white px-3 py-2 text-[14px] text-gray-900 outline-none focus:border-yellow-600"
      />
    </label>
  );
}

function SettingSection({
  title,
  badge,
  children,
}: {
  title: string;
  badge?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4 rounded-[12px] bg-white px-6 py-5 shadow-new">
      <div className="flex items-center gap-2">
        <h2 className="text-[17px] font-semibold text-gray-900">{title}</h2>
        {badge}
      </div>
      <div className="flex flex-col gap-3">{children}</div>
    </section>
  );
}

function ToggleRow({
  label,
  description,
  checked,
  disabled,
  onChange,
}: {
  label: string;
  description?: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <p className="text-[15px] font-medium text-gray-900">{label}</p>
        {description && (
          <p className="text-[12px] break-keep text-gray-500">{description}</p>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
          checked ? "bg-yellow-600" : "bg-gray-200"
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-5" : ""
          }`}
        />
      </button>
    </div>
  );
}
