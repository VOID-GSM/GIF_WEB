"use client";

import { GRADES, type Grade } from "@/entities/project";

import FilterDropdown from "./FilterDropdown";

interface GradeFilterProps {
  value: Grade;
  onChange: (grade: Grade) => void;
}

const GRADE_OPTIONS = GRADES.map((grade) => ({
  value: grade,
  label: `${grade}학년`,
}));

export default function GradeFilter({ value, onChange }: GradeFilterProps) {
  return (
    <FilterDropdown
      label="학년"
      value={value}
      options={GRADE_OPTIONS}
      onChange={onChange}
    />
  );
}
