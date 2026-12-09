import { describe, expect, it } from "vitest";
import { confirmTarget, otpDestination, otpType } from "./otp";

describe("otpType", () => {
  it("accepts the types of the e-mail links", () => {
    expect(otpType("signup")).toBe("signup");
    expect(otpType("invite")).toBe("invite");
    expect(otpType("magiclink")).toBe("magiclink");
    expect(otpType("recovery")).toBe("recovery");
    expect(otpType("email_change")).toBe("email_change");
  });

  it("refuses anything else", () => {
    expect(otpType("admin")).toBeNull();
    expect(otpType("")).toBeNull();
    expect(otpType(null)).toBeNull();
    expect(otpType(undefined)).toBeNull();
  });
});

describe("otpDestination", () => {
  const newPassword = "/pt-BR/new-password";

  it("sends recovery to the new password screen, not to the next of the link", () => {
    expect(otpDestination("recovery", "/pt-BR/redefinir-senha", newPassword)).toBe(newPassword);
    expect(otpDestination("recovery", "/pt-BR/admin", newPassword)).toBe(newPassword);
  });

  it("keeps the next of the other links", () => {
    expect(otpDestination("signup", "/pt-BR/admin", newPassword)).toBe("/pt-BR/admin");
    expect(otpDestination("invite", "/pt-BR/admin", newPassword)).toBe("/pt-BR/admin");
    expect(otpDestination("magiclink", "/pt-BR/dashboard", newPassword)).toBe("/pt-BR/dashboard");
  });
});

describe("the old confirmation address", () => {
  it("carries the token and the type to the new route", () => {
    expect(confirmTarget({ token_hash: "abc", type: "signup" })).toBe("/auth/confirm?token_hash=abc&type=signup");
  });

  it("carries the rest of the query, without losing a repeated value", () => {
    expect(confirmTarget({ token_hash: "abc", type: "magiclink", next: "/app", tag: ["a", "b"] }))
      .toBe("/auth/confirm?token_hash=abc&type=magiclink&next=%2Fapp&tag=a&tag=b");
  });

  it("goes to the new route without a question mark when there is no query", () => {
    expect(confirmTarget({})).toBe("/auth/confirm");
    expect(confirmTarget({ vazio: undefined })).toBe("/auth/confirm");
  });
});
