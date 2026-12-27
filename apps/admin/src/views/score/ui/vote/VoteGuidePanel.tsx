"use client";

import { useState } from "react";
import { VOTE_GUIDE_SECTIONS } from "./constants";

// 심사 관점 안내 — 항목(가·나·다)을 누르면 세부 질문이 펼쳐진다. 여러 항목을 동시에 펼칠 수 있다.
export default function VoteGuidePanel() {
  const [openTitles, setOpenTitles] = useState<Set<string>>(() => new Set());

  function toggle(title: string) {
    setOpenTitles((prev) => {
      const next = new Set(prev);
      if (next.has(title)) next.delete(title);
      else next.add(title);
      return next;
    });
  }

  return (
    <section
      className="overflow-hidden rounded-2xl border border-gray-200 bg-white"
      aria-label="심사 안내"
    >
      <p className="px-4 pt-4 pb-2 text-sm font-semibold text-gray-900 dark:text-white">심사 관점</p>
      <ul>
        {VOTE_GUIDE_SECTIONS.map(({ title, items }) => {
          const isOpen = openTitles.has(title);
          const panelId = `vote-guide-${title}`;
          return (
            <li
              key={title}
              className="border-t border-gray-100 first:border-t-0"
            >
              <button
                type="button"
                onClick={() => toggle(title)}
                aria-expanded={isOpen}
                aria-controls={panelId}
                className="flex w-full items-center justify-between px-4 py-3 text-left text-sm text-gray-700 cursor-pointer hover:bg-gray-100 dark:text-gray-200"
              >
                {title}
                <span
                  className={`text-[10px] text-gray-400 transition-transform ${isOpen ? "rotate-180" : ""}`}
                >
                  ▼
                </span>
              </button>
              {isOpen && (
                <ol
                  id={panelId}
                  className="flex flex-col gap-2 px-4 pb-4 pl-9 list-decimal text-sm text-gray-700 dark:text-gray-200"
                >
                  {items.map(({ label, question }) => (
                    <li key={question} className="leading-relaxed">
                      {label && (
                        <b className="font-semibold text-gray-900 dark:text-white">
                          {label}:{" "}
                        </b>
                      )}
                      {question}
                    </li>
                  ))}
                </ol>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
