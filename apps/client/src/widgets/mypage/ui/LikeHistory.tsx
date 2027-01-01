"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { ProjectLogo } from "@repo/ui";

import {
  MY_ENGAGEMENT_PAGE_SIZE,
  useGetMyLikedProjects,
} from "@/entities/engagement";
import { formatTimestamp } from "@/entities/form";
import {
  useGetMyLikedRetrospectiveComments,
  useGetMyLikedRetrospectives,
} from "@/entities/retrospective";
import ProfileAvatar from "@/shared/ui/ProfileAvatar";
import RetrospectiveCard from "@/widgets/retrospective/ui/RetrospectiveCard";

import ActivityCommentItem from "./ActivityCommentItem";
import { InfiniteActivityList, SectionFilter } from "./ActivityList";

const SECTIONS = ["project", "comment", "retrospective"] as const;
type LikeSection = (typeof SECTIONS)[number];

export default function LikeHistory({ isExternal }: { isExternal: boolean }) {
  const t = useTranslations("mypage.activity");
  const [section, setSection] = useState<LikeSection>("project");

  // 댓글 좋아요는 회고록 댓글에만 있고, 회고록은 재학생·선생님 전용이라 외부 사용자는 프로젝트만 본다
  if (isExternal) return <LikedProjectList />;

  return (
    <div className="flex flex-col gap-4">
      <SectionFilter
        label={t("sectionLabel")}
        sections={SECTIONS.map((value) => ({
          value,
          label: t(`likeSections.${value}`),
        }))}
        selected={section}
        onSelect={setSection}
      />
      {section === "project" && <LikedProjectList />}
      {section === "comment" && <LikedCommentList />}
      {section === "retrospective" && <LikedRetrospectiveList />}
    </div>
  );
}

function LikedProjectList() {
  const t = useTranslations("mypage.activity");
  const query = useGetMyLikedProjects();

  return (
    <InfiniteActivityList
      query={query}
      getId={(project) => project.projectId}
      errorText={t("likeError")}
      emptyText={t("noLike")}
      renderCount={(count) => t("likedCount", { count })}
    >
      {(projects) => (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {projects.map((project) => (
            <li key={project.projectId}>
              <Link
                href={`/projects/${project.projectId}`}
                className="flex items-center gap-3 rounded-lg border border-gray-100 p-3 transition-colors hover:bg-gray-100"
              >
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-white">
                  <ProjectLogo
                    src={project.logo}
                    alt={project.projectName}
                    className="h-full w-full object-cover"
                    fallbackClassName="h-full w-full bg-white object-contain p-2"
                  />
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="truncate text-[14px] font-medium text-gray-900">
                    {project.projectName}
                  </span>
                  <span className="truncate text-[12px] text-gray-700">
                    {project.teamName}
                  </span>
                  <span className="text-[12px] text-gray-600">
                    {t("likeCount", { count: project.likeCount })} ·{" "}
                    {formatTimestamp(project.likedAt)}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </InfiniteActivityList>
  );
}

function LikedCommentList() {
  const t = useTranslations("mypage.activity");
  const query = useGetMyLikedRetrospectiveComments();

  return (
    <InfiniteActivityList
      query={query}
      getId={(comment) => comment.commentId}
      errorText={t("likedCommentError")}
      emptyText={t("noLikedComment")}
      renderCount={(count) => t("likedCommentCount", { count })}
    >
      {(comments) => (
        <ul className="flex flex-col gap-2">
          {comments.map((comment) => (
            <ActivityCommentItem
              key={comment.commentId}
              href={`/retrospective/${comment.retrospectiveId}`}
              title={comment.retrospectiveTitle}
              timestamp={comment.likedAt}
              content={comment.content}
            >
              <div className="flex min-w-0 items-center gap-1.5 text-[12px] text-gray-600">
                <ProfileAvatar
                  src={comment.author.profileImage}
                  className="h-5 w-5"
                />
                <span className="truncate font-medium text-gray-900">
                  {comment.author.name ?? t("unknownAuthor")}
                </span>
                <span className="shrink-0">
                  · {t("likeCount", { count: comment.likeCount })}
                </span>
              </div>
            </ActivityCommentItem>
          ))}
        </ul>
      )}
    </InfiniteActivityList>
  );
}

function LikedRetrospectiveList() {
  const t = useTranslations("mypage.activity");
  const query = useGetMyLikedRetrospectives();

  return (
    <InfiniteActivityList
      query={query}
      getId={(retrospective) => retrospective.id}
      errorText={t("likedRetrospectiveError")}
      emptyText={t("noLikedRetrospective")}
      renderCount={(count) => t("likedRetrospectiveCount", { count })}
    >
      {(retrospectives) => (
        // 카드가 320px보다 좁으면 하단의 날짜와 좋아요 수가 겹치므로, 자리가 있을 때만 2열로 둔다
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,320px),1fr))] gap-4">
          {retrospectives.map((retrospective, index) => (
            <RetrospectiveCard
              key={retrospective.id}
              retrospective={retrospective}
              // 더 보기로 붙은 카드도 그 페이지 안의 순서만큼만 늦춘다
              animationDelayMs={(index % MY_ENGAGEMENT_PAGE_SIZE) * 40}
            />
          ))}
        </div>
      )}
    </InfiniteActivityList>
  );
}
