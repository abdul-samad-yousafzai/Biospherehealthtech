import { describe, expect, it } from "vitest";
import { COMPANY } from "@/constants/data";
import {
  buildMailtoHref,
  buildTelephoneHref,
  buildWhatsAppHref,
  COMPANY_CONTACT_DEFAULTS,
  companyContactSchema,
  mergeCompanyContactRows,
} from "@/lib/siteContent";
import {
  buildSocialLinkPayload,
  parseSocialLinkRows,
  socialLinkSchema,
} from "@/lib/socialLinks";

describe("company settings", () => {
  it("falls back to COMPANY values for empty and blank contact rows", () => {
    expect(mergeCompanyContactRows([])).toEqual(COMPANY_CONTACT_DEFAULTS);
    expect(
      mergeCompanyContactRows([
        { key: "contact.phone", value: " " },
        { key: "contact.email", value: "" },
        { key: "contact.address", value: "  " },
      ]),
    ).toEqual(COMPANY_CONTACT_DEFAULTS);
    expect(COMPANY_CONTACT_DEFAULTS.phone).toBe(COMPANY.phone);
    expect(COMPANY_CONTACT_DEFAULTS.phone1).toBe(COMPANY.phone1);
    expect(COMPANY_CONTACT_DEFAULTS.email).toBe(COMPANY.email);
    expect(COMPANY_CONTACT_DEFAULTS.address).toBe(COMPANY.address);
    expect(buildWhatsAppHref(COMPANY_CONTACT_DEFAULTS.whatsapp)).toBe(COMPANY.whatsappHref);
    expect(buildTelephoneHref(COMPANY_CONTACT_DEFAULTS.phone)).toBe(COMPANY.phoneHref);
    expect(buildTelephoneHref("not a phone number")).toBeUndefined();
  });

  it("builds Gmail compose and WhatsApp links correctly", () => {
    expect(buildMailtoHref("person+test@example.com")).toBe(
      "https://mail.google.com/mail/?view=cm&fs=1&to=person%2Btest%40example.com",
    );
    expect(buildMailtoHref("not-an-email")).toBeUndefined();
    expect(buildWhatsAppHref("+92 (305) 219-7471")).toBe(
      "https://wa.me/923052197471",
    );
  });

  it("requires phone numbers to include a country code", () => {
    expect(companyContactSchema.safeParse(COMPANY_CONTACT_DEFAULTS).success).toBe(true);
    expect(
      companyContactSchema.safeParse({
        ...COMPANY_CONTACT_DEFAULTS,
        phone: "0305 219 7471",
      }).success,
    ).toBe(false);
  });

  it("accepts secure social URLs and rejects invalid or overlong URLs", () => {
    const link = {
      platform: "linkedin",
      label: "Biosphere Healthtech",
      url: "https://www.linkedin.com/company/biosphere-healthtech/",
      is_active: true,
      display_order: 0,
    };

    expect(socialLinkSchema.safeParse(link).success).toBe(true);
    expect(socialLinkSchema.safeParse({ ...link, url: "http://example.com" }).success).toBe(
      false,
    );
    const maxLengthUrl = `https://example.com/${"a".repeat(300 - "https://example.com/".length)}`;
    expect(socialLinkSchema.safeParse({ ...link, url: maxLengthUrl }).success).toBe(true);
    expect(socialLinkSchema.safeParse({ ...link, url: `${maxLengthUrl}a` }).success).toBe(false);
    expect(parseSocialLinkRows([])).toEqual([]);
    expect(
      parseSocialLinkRows([
        {
          id: "linkedin-row",
          platform: "linkedin",
          label: "Biosphere Healthtech on LinkedIn",
          url: COMPANY.linkedinHref,
          is_active: true,
          display_order: 0,
        },
      ]),
    ).toHaveLength(1);
  });

  it("builds insert payloads without ids and update payloads with existing ids", () => {
    const link = {
      platform: "linkedin" as const,
      label: "Biosphere Healthtech",
      url: "https://www.linkedin.com/company/biosphere-healthtech/",
      is_active: true,
      display_order: 0,
    };
    const newPayload = buildSocialLinkPayload(link);
    expect(newPayload).not.toHaveProperty("id");
    expect(Object.prototype.hasOwnProperty.call(newPayload.payload, "id")).toBe(false);

    const existingPayload = buildSocialLinkPayload({ ...link, id: "existing-id" });
    expect(existingPayload.id).toBe("existing-id");
    expect(Object.prototype.hasOwnProperty.call(existingPayload.payload, "id")).toBe(false);
  });

  it("rejects invalid labels and URLs", () => {
    expect(
      socialLinkSchema.safeParse({
        platform: "linkedin",
        label: "A",
        url: "https://example.com",
        is_active: true,
        display_order: 0,
      }).success,
    ).toBe(false);
    expect(
      socialLinkSchema.safeParse({
        platform: "linkedin",
        label: "Valid label",
        url: "http://example.com",
        is_active: true,
        display_order: 0,
      }).success,
    ).toBe(false);
  });
});
