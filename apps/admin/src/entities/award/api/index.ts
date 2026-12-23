import { apiClient, type AwardGrade, type AwardType } from "@repo/lib";

import type {
  AwardResult,
  AwardSetting,
  PatchAwardSettingRequest,
} from "../model/types";

export const getAwardSettings = () =>
  apiClient.get<AwardSetting>("/api/award/settings");

export const patchAwardSettings = (body: PatchAwardSettingRequest) =>
  apiClient.patch<AwardSetting>("/api/award/settings", body);

export const getAwardResult = (type: AwardType, grade: AwardGrade) =>
  apiClient.get<AwardResult>("/api/award/result", { params: { type, grade } });
