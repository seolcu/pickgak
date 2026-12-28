import { describe, expect, it } from "vitest";
import src from "./PickPage.tsx?raw";

// 320px에서 가로로 넘치던 문제: 모바일에서 열 템플릿이 없는 grid는 암묵적 열이 내용의
// 최소 너비까지 늘어나, 팀 줄과 밴 줄이 화면 오른쪽 밖으로 잘렸다 (실제 렌더링 320px에서 32px 넘침).
// jsdom은 레이아웃을 계산하지 않으므로, 선택 화면의 본문 grid가 모바일 열을 minmax(0,1fr)로 고정하는지 소스에서 확인한다.
describe("PickPage 본문 grid", () => {
  const grids = [...src.matchAll(/className="(grid items-start[^"]*|grid grid-cols[^"]*items-start[^"]*)"/g)].map((m) => m[1]);

  it("본문 grid를 찾는다", () => {
    expect(grids.length).toBeGreaterThanOrEqual(3);
  });

  it("모든 본문 grid가 모바일 열을 minmax(0,1fr)로 고정한다", () => {
    for (const cls of grids) expect(cls).toMatch(/(^| )grid-cols-\[minmax\(0,1fr\)\]( |$)/);
  });
});
