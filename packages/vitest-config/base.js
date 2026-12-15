import { defineConfig } from "vitest/config";

// 모든 워크스페이스가 공유하는 테스트 기본값.
// 각 패키지는 mergeConfig 로 이 설정을 확장하고, 필요한 것(environment, setupFiles 등)만 덮어쓴다.
export const baseConfig = defineConfig({
  test: {
    // 테스트 파일은 소스 옆에 둔다 (FSD slice 단위 응집도 유지).
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
    // 테스트끼리 mock·전역 상태가 새지 않도록 매 테스트 후 원상복구한다.
    restoreMocks: true,
    unstubGlobals: true,
    unstubEnvs: true,
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/**/*.{test,spec}.{ts,tsx}", "src/**/index.ts", "src/**/types.ts"],
      reporter: ["text", "json-summary", "html"],
    },
  },
});
