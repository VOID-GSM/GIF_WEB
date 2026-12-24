import { apiClient } from "@repo/lib";

import type {
  PostClientInfoRequest,
  PostClientInfoResponse,
  PostExternalProfileRequest,
  PostExternalProfileResponse,
} from "../model/types";

export const postClientInfo = (body: PostClientInfoRequest) =>
  apiClient.post<PostClientInfoResponse>("/api/additional-info/client", body);

export const postExternalProfile = (body: PostExternalProfileRequest) =>
  apiClient.post<PostExternalProfileResponse>(
    "/api/auth/external/profile",
    body,
  );
