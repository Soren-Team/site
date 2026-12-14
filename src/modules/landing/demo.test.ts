import { describe, expect, it } from "vitest";
import { normalizeDemo, toDemoPayload, validateDemo, type DemoRequest } from "./demo";

const valid: DemoRequest = {
  name: " Ana Souza ",
  email: " ANA@ACME.TEST ",
  company: " Acme ",
  role: " Head of Integrations ",
  systems: ["sap", "google-cloud"],
  phone: " +55 11 90000-0000 ",
  message: " SAP to Salesforce ",
  consent: true,
  website: "",
};

describe("demo request validation", () => {
  it("accepts a complete request and normalizes the fields", () => {
    expect(validateDemo(valid)).toEqual({});
    expect(normalizeDemo(valid)).toMatchObject({
      name: "Ana Souza",
      email: "ana@acme.test",
      systems: ["sap", "google-cloud"],
      website: "",
    });
  });

  it("requires every mandatory field and at least one system", () => {
    expect(validateDemo({ ...valid, name: " ", company: "", role: "", systems: [], consent: false })).toEqual({
      name: "required",
      company: "required",
      role: "required",
      systems: "systems",
      consent: "consent",
    });
  });

  it("rejects an invalid email", () => {
    expect(validateDemo({ ...valid, email: "not-an-email" })).toEqual({ email: "email" });
  });

  it("builds the API payload with optional empty fields as null", () => {
    expect(toDemoPayload({ ...valid, phone: "", message: "", website: "spam" }, "en")).toMatchObject({
      email: "ana@acme.test",
      systems: ["sap", "google-cloud"],
      phone: null,
      message: null,
      website: "spam",
      locale: "en",
      consent: true,
    });
  });
});
