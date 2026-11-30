// OWNED BY YOU (learner-added browser check; the other specs in this folder are supplied).
//
// 1. Recorded events persist across page reloads and render in events.html.
//    The collector keeps events in server memory, so they survive page reloads but not a server restart.
// 2. When P2_URL is set, the checks are hitting a packed release, not the dev server:
//    the dev server labels responses "development"; a release uses its release.json name.
import { test, expect } from "@playwright/test";
import { action, startVerified } from "./helpers.mjs";

test("target server identifies itself (packed release when P2_URL is set)", async ({ request }) => {
  const response = await request.get("/api/boards/reference");
  const release = response.headers()["x-lab-release"];
  console.log(`X-Lab-Release: ${release}  (P2_URL=${process.env.P2_URL ?? "unset"})`);
  if (process.env.P2_URL) expect(release).not.toBe("development");
  else expect(release).toBe("development");
});

test("recorded events persist across reloads and render in the event view", async ({ page }) => {
  await startVerified(page);
  const runId = (await page.locator("#run-id").textContent()) ?? "";
  await action(page, "east").click();
  await expect(page.locator("#telemetry")).toHaveText("Recorded locally");
  await action(page, "north").click(); // rejected: EDGE
  await expect(page.locator("#result")).toHaveText(/EDGE/);
  await expect(page.locator("#telemetry")).toHaveText("Recorded locally");

  await page.reload(); // the game page forgets its session; the collector keeps the rows
  await page.goto(`/events.html?runId=${runId}`);
  await page.reload();

  const rows = page.locator(`#rows tr[data-run-id="${runId}"]`);
  await expect(rows).toHaveCount(2);
  await expect(page.locator("#summary")).toContainText(`Showing 2 of`);

  const first = rows.nth(0);
  await expect(first.locator('[data-field="sequence"]')).toHaveText("1");
  await expect(first.locator('[data-field="action"]')).toHaveText("east");
  await expect(first.locator('[data-field="accepted"]')).toHaveText("accepted");
  await expect(first.locator('[data-field="before"]')).toContainText('"position":{"x":0,"y":0}');
  await expect(first.locator('[data-field="after"]')).toContainText('"position":{"x":1,"y":0}');

  const second = rows.nth(1);
  await expect(second.locator('[data-field="sequence"]')).toHaveText("2");
  await expect(second.locator('[data-field="action"]')).toHaveText("north");
  await expect(second.locator('[data-field="accepted"]')).toHaveText("rejected");
  const [before, after] = await Promise.all([
    second.locator('[data-field="before"]').textContent(),
    second.locator('[data-field="after"]').textContent(),
  ]);
  expect(after).toBe(before); // a rejected action leaves the state unchanged
});
