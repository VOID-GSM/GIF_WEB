import { apiClient } from "@repo/lib";

import type {
  PostExternalProfileRequest,
  PostExternalProfileResponse,
} from "../model/types";

export const postExternalProfile = (body: PostExternalProfileRequest) =>
  apiClient.post<PostExternalProfileResponse>(
    "/api/auth/external/profile",
    body,
  );
