import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AdminSettingsPage from "@/pages/admin/AdminSettingsPage";
import { getSiteContentRows, saveSiteContentRows } from "@/lib/siteContent";
import { getSocialLinks } from "@/lib/socialLinks";
import { getSiteStatCounts, getSiteStats, SITE_STATS_SHOW_YEARS_KEY } from "@/lib/siteStats";

vi.mock("@/lib/siteContent", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/siteContent")>();
  return {
    ...actual,
    getSiteContentRows: vi.fn(),
    saveSiteContentRows: vi.fn(),
  };
});

vi.mock("@/lib/socialLinks", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/socialLinks")>();
  return {
    ...actual,
    getSocialLinks: vi.fn(),
  };
});

vi.mock("@/lib/siteStats", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/siteStats")>();
  return {
    ...actual,
    getSiteStatCounts: vi.fn(),
    getSiteStats: vi.fn(),
  };
});

describe("AdminSettingsPage Years Experience switch", () => {
  let root: Root | undefined;
  let container: HTMLDivElement | undefined;

  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
    vi.mocked(getSiteContentRows).mockResolvedValue([
      { key: SITE_STATS_SHOW_YEARS_KEY, value: "true" },
    ]);
    vi.mocked(saveSiteContentRows).mockResolvedValue(undefined);
    vi.mocked(getSocialLinks).mockResolvedValue([]);
    vi.mocked(getSiteStats).mockResolvedValue([]);
    vi.mocked(getSiteStatCounts).mockResolvedValue({});
  });

  afterEach(async () => {
    if (root) {
      await act(async () => root?.unmount());
      root = undefined;
    }
    container?.remove();
    container = undefined;
    vi.unstubAllGlobals();
  });

  it("saves only the string values true and false in site_content", async () => {
    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
    await act(async () => {
      root?.render(<AdminSettingsPage />);
    });

    const getSwitch = () =>
      container?.querySelector<HTMLButtonElement>(
        'button[role="switch"][aria-label="Show Years Experience"]',
      );

    expect(getSwitch()?.getAttribute("aria-checked")).toBe("true");

    await act(async () => {
      getSwitch()?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    });
    expect(saveSiteContentRows).toHaveBeenNthCalledWith(1, [
      { key: SITE_STATS_SHOW_YEARS_KEY, value: "false" },
    ]);
    expect(getSwitch()?.getAttribute("aria-checked")).toBe("false");

    await act(async () => {
      getSwitch()?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    });
    expect(saveSiteContentRows).toHaveBeenNthCalledWith(2, [
      { key: SITE_STATS_SHOW_YEARS_KEY, value: "true" },
    ]);
    expect(getSwitch()?.getAttribute("aria-checked")).toBe("true");
  });
});
