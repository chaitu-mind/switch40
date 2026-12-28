import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { PROBLEM_BY_ID } from "../../src/content/dsa";

const ROUTES = ["/", "/planner", "/syllabus", "/syllabus/javascript", "/dsa", "/dsa/two-sum", "/dsa/patterns", "/dsa/practice",
  "/system-design/hld", "/system-design/hld/hld-url-shortener", "/system-design/lld/lld-parking-lot", "/leadership",
  "/mocks", "/applications", "/offers", "/notes", "/settings"];

test("every page renders without errors, overflow or serious accessibility violations", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  const problems: string[] = [];
  for (const viewport of [{ width: 1280, height: 800 }, { width: 375, height: 740 }]) {
    await page.setViewportSize(viewport);
    for (const route of ROUTES) {
      await page.goto(route);
      await expect(page.locator("h1")).toBeVisible();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (overflow > 1) problems.push(`${route} @${viewport.width}: overflows by ${overflow}px`);
      const axe = await new AxeBuilder({ page }).analyze();
      for (const v of axe.violations.filter((v) => v.impact === "serious" || v.impact === "critical"))
        problems.push(`${route} @${viewport.width}: ${v.id} ${v.nodes[0].target}`);
    }
  }
  expect(problems).toEqual([]);
  expect(errors).toEqual([]);
});

test("runs code in the worker and keeps the attempt after reload", async ({ page }) => {
  await page.goto("/dsa/two-sum");
  const editor = page.getByLabel("Code editor");
  await editor.fill(PROBLEM_BY_ID.get("two-sum")!.solution);
  await page.getByRole("button", { name: /Run 3 tests/ }).click();
  await expect(page.getByText("3 of 3 tests passed")).toBeVisible();
  await editor.fill("function twoSum(nums: number[], target: number): number[] { while (true) {} }");
  await page.getByRole("button", { name: /Run 3 tests/ }).click();
  await expect(page.getByText(/Time limit exceeded/)).toBeVisible({ timeout: 10_000 });
  await page.getByRole("button", { name: "Save attempt" }).click();
  await page.reload();
  await expect(page.getByText(/confidence 3\/5/)).toBeVisible();
  await expect(editor).toHaveValue(/while \(true\)/);
});

test("saves an application and restores a backup", async ({ page }) => {
  await page.goto("/applications");
  await page.getByRole("button", { name: "Add application" }).click();
  await page.getByLabel("Company").fill("Example Co");
  await page.getByLabel("Position").fill("Tech Lead");
  await page.getByRole("button", { name: "Save" }).click();
  await page.reload();
  await expect(page.getByText("Example Co · Tech Lead")).toBeVisible();

  await page.goto("/settings");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export JSON backup" }).click();
  const file = await (await download).path();
  await page.getByRole("button", { name: "Reset all data" }).click();
  await page.getByRole("button", { name: "Yes, erase everything" }).click();
  await page.getByLabel("Import a backup or profile file").setInputFiles(file);
  await page.getByRole("button", { name: "Merge, keeping mine" }).click();
  await page.goto("/applications");
  await expect(page.getByText("Example Co · Tech Lead")).toBeVisible();
});
