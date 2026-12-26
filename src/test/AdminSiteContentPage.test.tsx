import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SITE_CONTENT_DEFAULTS } from "@/constants/data";
import type { SiteContent } from "@/lib/siteContent";
import AdminSiteContentPage from "@/pages/admin/AdminSiteContentPage";
import { getSiteContent } from "@/lib/siteContent";

vi.mock("@/lib/siteContent", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/siteContent")>();
  return {
    ...actual,
    getSiteContent: vi.fn(),
  };
});

describe("AdminSiteContentPage", () => {
  let root: Root | undefined;

  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  });

  afterEach(async () => {
    if (root) {
      await act(async () => root?.unmount());
      root = undefined;
    }
    vi.unstubAllGlobals();
  });

  it("keeps the form hidden instead of showing defaults while content is loading", async () => {
    let resolveContent!: (content: SiteContent) => void;
    vi.mocked(getSiteContent).mockReturnValue(
      new Promise((resolve) => {
        resolveContent = resolve;
      }),
    );

    const container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
    await act(async () => {
      root?.render(<AdminSiteContentPage />);
    });

    expect(container.textContent).toContain("Loading site content...");
    expect(container.querySelector("textarea")).toBeNull();
    expect(container.textContent).not.toContain(SITE_CONTENT_DEFAULTS["about.intro"]);

    const loadedContent = {
      ...SITE_CONTENT_DEFAULTS,
      "about.intro": "Loaded introduction from the database.",
    };
    await act(async () => {
      resolveContent(loadedContent);
    });

    expect(container.querySelector<HTMLTextAreaElement>("#about\\.intro")?.value).toBe(
      loadedContent["about.intro"],
    );
  });
});
