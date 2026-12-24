"use client";

import { useMutation } from "@tanstack/react-query";

import { postTeacherCodeSignIn } from "../api";

export function usePostTeacherCodeSignIn() {
  return useMutation({ mutationFn: postTeacherCodeSignIn });
}
