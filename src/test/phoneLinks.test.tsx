import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Contact } from "@/components/sections/Contact";
import { Footer } from "@/components/layout/Footer";
import { COMPANY } from "@/constants/data";
import { buildTelephoneHref, COMPANY_CONTACT_DEFAULTS } from "@/lib/siteContent";

vi.mock("@/lib/siteContent", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/siteContent")>();
  return {
    ...actual,
    getCompanyContactSettings: vi.fn().mockResolvedValue(actual.COMPANY_CONTACT_DEFAULTS),
  };
});

vi.mock("@/lib/foundedYear", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/foundedYear")>();
  const { COMPANY: company } = await vi.importActual<typeof import("@/constants/data")>(
    "@/constants/data",
  );
  return {
    ...actual,
    getFoundedYear: vi.fn().mockResolvedValue(company.foundedYear),
  };
});

vi.mock("@/lib/socialLinks", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/socialLinks")>();
  return {
    ...actual,
    getSocialLinks: vi.fn().mockResolvedValue([]),
  };
});

let footerRoot: Root | undefined;
let contactRoot: Root | undefined;
let footerContainer: HTMLDivElement | undefined;
let contactContainer: HTMLDivElement | undefined;

afterEach(async () => {
  await act(async () => {
    footerRoot?.unmount();
    contactRoot?.unmount();
  });
  footerRoot = undefined;
  contactRoot = undefined;
  footerContainer?.remove();
  contactContainer?.remove();
  footerContainer = undefined;
  contactContainer = undefined;
  vi.unstubAllGlobals();
});

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});

describe("public phone links", () => {
  it("builds a dialer link for the saved phone number", () => {
    expect(buildTelephoneHref(COMPANY.phone)).toBe("tel:+923052197471");
  });

  it("renders phone numbers as tel links without adjacent WhatsApp icons", async () => {
    footerContainer = document.createElement("div");
    contactContainer = document.createElement("div");
    document.body.append(footerContainer, contactContainer);
    footerRoot = createRoot(footerContainer);
    contactRoot = createRoot(contactContainer);
    await act(async () => {
      footerRoot?.render(
        <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <Footer />
        </MemoryRouter>,
      );
      contactRoot?.render(<Contact />);
    });

    const footerPhones = footerContainer.querySelectorAll('a[href^="tel:"]');
    const contactPhones = contactContainer.querySelectorAll('a[href^="tel:"]');

    expect(footerPhones).toHaveLength(2);
    expect(contactPhones).toHaveLength(1);
    for (const phoneLink of [...footerPhones, ...contactPhones]) {
      expect(phoneLink.parentElement?.querySelector('[aria-label="WhatsApp"]')).toBeNull();
    }
    expect(contactContainer.querySelector('a[aria-label="WhatsApp"]')).not.toBeNull();
    expect(footerContainer.textContent).toContain(COMPANY_CONTACT_DEFAULTS.phone);
  });
});
