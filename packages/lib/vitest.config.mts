import { baseConfig } from "@repo/vitest-config/base";
import { defineConfig, mergeConfig } from "vitest/config";

export default mergeConfig(
  baseConfig,
  defineConfig({
    test: {
      // 쿠키·location·sessionStorage 를 다루는 코드가 많아 기본은 브라우저 환경.
      // 서버(SSR) 분기를 검증할 파일은 상단에 `// @vitest-environment node` 로 덮어쓴다.
      environment: "jsdom",
      environmentOptions: {
        jsdom: { url: "https://gif.test/" },
      },
      env: {
        NEXT_PUBLIC_API_URL: "https://api.gif.test",
      },
      setupFiles: ["./src/test/setup.ts"],
      coverage: {
        exclude: ["src/test/**"],
      },
    },
  }),
);
