"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

import { useGetMyComments } from "@/entities/engagement";
import { useGetMyRetrospectiveComments } from "@/entities/retrospective";

import ActivityCommentItem from "./ActivityCommentItem";
import { InfiniteActivityList, SectionFilter } from "./ActivityList";

const SECTIONS = ["project", "retrospective"] as const;
type CommentSection = (typeof SECTIONS)[number];

export default function CommentHistory({ isExternal }: { isExternal: boolean }) {
  const t = useTranslations("mypage.activity");
  const [section, setSection] = useState<CommentSection>("project");

  // 회고록은 재학생·선생님 전용이라 외부 사용자는 프로젝트 댓글만 본다
  if (isExternal) return <ProjectCommentList />;

  return (
    <div className="flex flex-col gap-4">
      <SectionFilter
        label={t("sectionLabel")}
        sections={SECTIONS.map((value) => ({
          value,
          label: t(`commentSections.${value}`),
        }))}
        selected={section}
        onSelect={setSection}
      />
      {section === "project" && <ProjectCommentList />}
      {section === "retrospective" && <RetrospectiveCommentList />}
    </div>
  );
}

function ProjectCommentList() {
  const t = useTranslations("mypage.activity");
  const query = useGetMyComments();

  return (
    <InfiniteActivityList
      query={query}
      getId={(comment) => comment.id}
      errorText={t("commentError")}
      emptyText={t("noComment")}
      renderCount={(count) => t("commentCount", { count })}
    >
      {(comments) => (
        <ul className="flex flex-col gap-2">
          {comments.map((comment) => (
            <ActivityCommentItem
              key={comment.id}
              href={`/projects/${comment.projectId}`}
              title={`${comment.teamName} · ${comment.projectName}`}
              timestamp={comment.createdAt}
              content={comment.content}
            >
              {comment.hidden && (
                <span className="text-[12px] font-medium text-red-500">
                  {t("hiddenComment")}
                </span>
              )}
            </ActivityCommentItem>
          ))}
        </ul>
      )}
    </InfiniteActivityList>
  );
}

function RetrospectiveCommentList() {
  const t = useTranslations("mypage.activity");
  const query = useGetMyRetrospectiveComments();

  return (
    <InfiniteActivityList
      query={query}
      getId={(comment) => comment.id}
      errorText={t("retrospectiveCommentError")}
      emptyText={t("noRetrospectiveComment")}
      renderCount={(count) => t("retrospectiveCommentCount", { count })}
    >
      {(comments) => (
        <ul className="flex flex-col gap-2">
          {comments.map((comment) => (
            <ActivityCommentItem
              key={comment.id}
              href={`/retrospective/${comment.retrospectiveId}`}
              title={comment.retrospectiveTitle}
              timestamp={comment.createdAt}
              content={comment.content}
            >
              <span className="text-[12px] text-gray-600">
                {t("likeCount", { count: comment.likeCount })}
              </span>
              {comment.hidden && (
                <span className="text-[12px] font-medium text-red-500">
                  {t("hiddenRetrospectiveComment")}
                </span>
              )}
            </ActivityCommentItem>
          ))}
        </ul>
      )}
    </InfiniteActivityList>
  );
}
