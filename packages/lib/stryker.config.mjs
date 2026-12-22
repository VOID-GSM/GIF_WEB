// @ts-check
// Mutation testing: 소스에 작은 버그(mutant)를 자동으로 심고, 테스트가 이를 잡아내는지(killed) 측정한다.
// 커버리지는 "실행했는가"만 보지만, mutation score 는 "버그를 잡는가"를 본다.
/** @type {import('@stryker-mutator/api/core').PartialStrykerOptions} */
const config = {
  testRunner: "vitest",
  vitest: { configFile: "vitest.config.mts" },
  // 테스트로 보호하기로 한 파일만 대상으로 한다. 테스트를 추가하면 여기에도 추가한다.
  mutate: [
    "src/axios.ts",
    "src/auth.ts",
    "src/cookie.ts",
    "src/url.ts",
    "src/notification/lib.ts",
  ],
  // 각 mutant 를 덮는 테스트만 골라 실행해 시간을 줄인다.
  coverageAnalysis: "perTest",
  reporters: ["clear-text", "progress", "html", "json"],
  htmlReporter: { fileName: "reports/mutation/index.html" },
  jsonReporter: { fileName: "reports/mutation/mutation.json" },
  // 2026-12 기준 96.58%. 남은 survivor 는 모두 equivalent mutant(동작이 같아 잡을 수 없음)다.
  // 점수가 break 미만으로 떨어지면 실패시켜 테스트 품질 저하를 막는다.
  thresholds: { high: 95, low: 90, break: 90 },
  tempDirName: ".stryker-tmp",
  cleanTempDir: "always",
};

export default config;
