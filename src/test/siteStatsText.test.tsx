import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { AboutStatLabel, AboutStatValue } from "@/components/sections/About";
import { siteStatSchema, type SiteStatInput } from "@/lib/siteStats";

vi.mock("@/components/ui/AnimatedCounter", () => ({
  AnimatedCounter: ({ target, suffix }: { target: number; suffix?: string }) => (
    <span data-animated-counter="true">
      {target}
      {suffix}
    </span>
  ),
}));

const baseStat = {
  source: "manual",
  value: 0,
  suffix: "+",
  label: "Availability",
  icon: "box",
  is_active: true,
  display_order: 0,
};

describe("text-only site stats", () => {
  it("requires text_value for text rows", () => {
    expect(
      siteStatSchema.safeParse({
        ...baseStat,
        kind: "text",
        text_value: null,
      }).success,
    ).toBe(false);
    expect(
      siteStatSchema.safeParse({
        ...baseStat,
        kind: "text",
      }).success,
    ).toBe(false);
  });

  it("ignores text_value on number rows and normalizes it to null", () => {
    const parsed = siteStatSchema.safeParse({
      ...baseStat,
      kind: "number",
      text_value: "stale text",
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.text_value).toBeNull();
  });

  it("rejects headings longer than 40 characters", () => {
    expect(
      siteStatSchema.safeParse({
        ...baseStat,
        kind: "text",
        text_value: "x".repeat(41),
      }).success,
    ).toBe(false);
  });

  it("renders the bold heading before a normal-case subline", () => {
    const stat: SiteStatInput = {
      kind: "text",
      text_value: "Open 24/7",
      source: "manual",
      value: 0,
      suffix: "+",
      label: "Availability",
      icon: "box",
      is_active: true,
      display_order: 0,
    };
    const markup = renderToStaticMarkup(
      <>
        <AboutStatValue stat={stat} />
        <AboutStatLabel label="Available around the clock" kind="text" />
      </>,
    );

    expect(markup).toContain("Open 24/7");
    expect(markup).toContain("line-clamp-2 text-xl font-bold leading-tight");
    expect(markup).toContain("md:text-2xl");
    expect(markup).toContain("line-clamp-2 text-sm leading-snug");
    expect(markup).not.toContain("uppercase");
    expect(markup.indexOf("Open 24/7")).toBeLessThan(
      markup.indexOf("Available around the clock"),
    );
    expect(markup).not.toContain("data-animated-counter");
  });

  it("accepts an empty label and rejects labels longer than 40 characters", () => {
    expect(
      siteStatSchema.safeParse({
        ...baseStat,
        kind: "number",
        text_value: null,
        label: "",
      }).success,
    ).toBe(true);
    expect(
      siteStatSchema.safeParse({
        ...baseStat,
        kind: "number",
        text_value: null,
        label: "x".repeat(41),
      }).success,
    ).toBe(false);
    const parsedNullLabel = siteStatSchema.safeParse({
      ...baseStat,
      kind: "number",
      text_value: null,
      label: null,
    });
    expect(parsedNullLabel.success && parsedNullLabel.data.label).toBe("");
  });

  it("does not render a label element when the label is empty or whitespace", () => {
    const stat: SiteStatInput = {
      kind: "text",
      text_value: "Open 24/7",
      source: "manual",
      value: 0,
      suffix: "+",
      label: "",
      icon: "box",
      is_active: true,
      display_order: 0,
    };
    const markup = renderToStaticMarkup(
      <>
        <AboutStatValue stat={stat} />
        <AboutStatLabel label="   " kind="text" />
      </>,
    );
    expect(markup).toContain("Open 24/7");
    expect(markup).not.toContain("text-sm leading-snug");
  });
});
