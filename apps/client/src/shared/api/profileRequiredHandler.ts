import { apiClient } from "@repo/lib";

import { EXTERNAL_SIGNUP_PATH, matchesPathPrefix } from "../constants";
import { buildSignupPath } from "../utils";

// 이름·휴대전화번호를 입력하지 않은 외부 사용자가 투표 등 프로필이 필요한 API를 부르면
// 서버가 403 + 이 코드로 응답한다. (기능 배포 전부터 로그인해 있던 외부 사용자 대비)
export const PROFILE_REQUIRED_CODE = "PROFILE_REQUIRED";

let isRegistered = false;
// 동시에 여러 요청이 403 을 받아도 한 번만 이동한다.
let isRedirecting = false;

export function registerProfileRequiredHandler() {
  if (isRegistered || typeof window === "undefined") return;
  isRegistered = true;

  apiClient.interceptors.response.use(
    (res) => res,
    (error) => {
      const isProfileRequired =
        error?.response?.status === 403 &&
        error.response.data?.code === PROFILE_REQUIRED_CODE;

      const { pathname, search } = window.location;
      if (
        isProfileRequired &&
        !isRedirecting &&
        !matchesPathPrefix(pathname, [EXTERNAL_SIGNUP_PATH])
      ) {
        isRedirecting = true;
        // 가입을 마치면 보던 페이지로 돌아온다.
        window.location.replace(
          buildSignupPath(`${pathname}${search}`, EXTERNAL_SIGNUP_PATH),
        );
      }

      return Promise.reject(error);
    },
  );
}
