import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { certificationSchema } from "./certification.schemas";

const DRAFT = { typeId: "type", number: "", issuer: "", issuedOn: "2026-12-31", expiresOn: "" };
const getMessages = (changes: Partial<typeof DRAFT>) =>
  certificationSchema.safeParse({ ...DRAFT, ...changes }).error?.issues.map(({ message }) => message) ?? [];

describe("certificationSchema", () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: new Date("2026-12-31T12:00:00Z") });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("sends the empty fields as null", () => {
    expect(certificationSchema.parse(DRAFT)).toEqual({ ...DRAFT, number: null, issuer: null, expiresOn: null });
  });

  it("checks the dates", () => {
    expect(getMessages({ issuedOn: "2027-01-01" })).toEqual(["The issue date cannot be in the future."]);
    expect(getMessages({ expiresOn: "2026-12-31" })).toEqual(["The expiry date must be after the issue date."]);
    expect(getMessages({ expiresOn: "2027-01-01" })).toEqual([]);
  });
});
