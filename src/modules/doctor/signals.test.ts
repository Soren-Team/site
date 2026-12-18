import { describe, expect, it } from "vitest";
import { doctor } from "@/modules/i18n/messages/doctor";
import { ptBR } from "@/modules/i18n/messages/pt-BR";
import { categoryKey } from "./labels";
import { evidenceKind } from "./diagnosis";
import { originKey } from "./labels";
import {
  SIGNAL_PARAM_FIELDS, buildSignalParams, chartUnit, formatSignalValue, kindKey, paramKey, parseParamValue, pointValue, pointsInOrder, validateSignalParams,
  volumeHasRange, type SignalPoint,
} from "./signals";

/** Example payloads in the shape of the B5 contract (spec section 7.1), marked as examples:
 * the OpenAPI of the backend PR replaces them when it lands. */
const examplePoint: SignalPoint = {
  bucket_start: "2026-12-17T12:00:00Z",
  bucket_seconds: 300,
  request_count: 120,
  error_count: 8,
  timeout_count: 2,
  latency_p50_ms: 900,
  latency_p95_ms: 2400,
};

describe("signal kinds", () => {
  it("the six signal kinds have a label in both languages", () => {
    for (const kind of ["latency", "errors", "timeout", "stopped", "volume", "backlog"]) {
      const key = kindKey(kind);
      expect(key).toBeTruthy();
      expect(doctor[key as keyof typeof doctor]).toBeTruthy();
      expect(ptBR[key as keyof typeof ptBR]).toBeTruthy(); // english-ok: pt-BR translation assertion
    }
    expect(kindKey("other")).toBeNull();
  });

  it("the six signal categories have a label in both languages", () => {
    for (const category of ["SIGNAL_LATENCY", "SIGNAL_ERRORS", "SIGNAL_TIMEOUT", "SIGNAL_STOPPED", "SIGNAL_VOLUME", "SIGNAL_BACKLOG"]) {
      const key = categoryKey(category);
      expect(key).toBeTruthy();
      expect(doctor[key as keyof typeof doctor]).toBeTruthy();
      expect(ptBR[key as keyof typeof ptBR]).toBeTruthy(); // english-ok: pt-BR translation assertion
    }
  });

  it("the origin badge only knows the two origins", () => {
    expect(originKey("signal")).toBe("site.doctor.incident.origin.signal");
    expect(originKey("executions")).toBe("site.doctor.incident.origin.executions");
    expect(originKey("other")).toBeNull();
  });
});

describe("signal series", () => {
  it("each kind draws its own value", () => {
    expect(pointValue("latency", examplePoint)).toBe(2400);
    expect(pointValue("errors", examplePoint)).toBeCloseTo((100 * 8) / 120);
    expect(pointValue("timeout", examplePoint)).toBe(2);
    expect(pointValue("stopped", examplePoint)).toBe(120);
    expect(pointValue("volume", examplePoint)).toBe(120);
  });

  it("a bucket without errors or without requests contributes zero, not NaN", () => {
    const empty: SignalPoint = { ...examplePoint, request_count: 0, error_count: null, timeout_count: null, latency_p95_ms: null };
    expect(pointValue("errors", empty)).toBe(0);
    expect(pointValue("latency", empty)).toBe(0);
    expect(pointValue("timeout", empty)).toBe(0);
  });

  it("the chart unit follows the kind", () => {
    expect(chartUnit("latency")).toBe("site.doctor.signal.unit.ms");
    expect(chartUnit("errors")).toBe("site.doctor.signal.unit.percent");
    expect(chartUnit("timeout")).toBe("site.doctor.signal.unit.timeouts");
    expect(chartUnit("stopped")).toBe("site.doctor.signal.unit.requests");
    expect(chartUnit("volume")).toBe("site.doctor.signal.unit.requests");
  });

  it("the series reads in bucket order, whatever the API returned", () => {
    const later = { ...examplePoint, bucket_start: "2026-12-17T12:05:00Z" };
    expect(pointsInOrder([later, examplePoint]).map((point) => point.bucket_start)).toEqual([examplePoint.bucket_start, later.bucket_start]);
  });
});

describe("signal values", () => {
  it("milliseconds become a duration, the error rate a percentage, the rest a number", () => {
    expect(formatSignalValue("en", "ms", 2400)).toBe("2.4 s");
    expect(formatSignalValue("en", "ms", 850)).toBe("850 ms");
    expect(formatSignalValue("pt-BR", "percent", 6.66)).toBe("6,7%");
    expect(formatSignalValue("en", "requests", 1234)).toBe("1,234");
    expect(formatSignalValue("pt-BR", "timeouts", 3)).toBe("3");
  });
});

describe("signal evidence and defaults", () => {
  it("the diagnosis evidence of a signal shows the metric signal label", () => {
    expect(evidenceKind({ kind: "signal", label: "SIGNAL_LATENCY" })).toEqual({ key: "site.doctor.diagnosis.evidence.signal" });
  });

  it("volume only counts as ready when some bound is set", () => {
    expect(volumeHasRange({})).toBe(false);
    expect(volumeHasRange({ min_requests: 0 })).toBe(false);
    expect(volumeHasRange({ min_requests: 10 })).toBe(true);
    expect(volumeHasRange({ max_requests: 500 })).toBe(true);
  });
});

describe("signal thresholds (settings screen)", () => {
  it("every kind with a collector declares its fields with the ranges of the spec", () => {
    expect(Object.keys(SIGNAL_PARAM_FIELDS).sort()).toEqual(["errors", "latency", "stopped", "timeout", "volume"]);
    expect(SIGNAL_PARAM_FIELDS.latency.map((field) => field.name)).toEqual(["p95_ms", "minutes", "min_requests"]);
    expect(SIGNAL_PARAM_FIELDS.stopped.map((field) => [field.min, field.max])).toEqual([[15, 1440]]);
    expect(SIGNAL_PARAM_FIELDS.volume.map((field) => [field.min, field.max])).toEqual([[1, 100000], [1, 100000], [5, 1440]]);
  });

  it("a param value is a whole number inside the range; empty is just not informed", () => {
    const field = SIGNAL_PARAM_FIELDS.latency.find((item) => item.name === "p95_ms");
    expect(field && parseParamValue("2000", field)).toBe(2000);
    expect(field && parseParamValue("99", field)).toBeNull();
    expect(field && parseParamValue("600001", field)).toBeNull();
    expect(field && parseParamValue("2.5", field)).toBeNull();
    expect(field && parseParamValue("", field)).toBeNull();
  });

  it("the screen refuses an out-of-range value and a backwards range", () => {
    expect(validateSignalParams("latency", { p95_ms: 2000, minutes: 10, min_requests: 10 })).toEqual([]);
    expect(validateSignalParams("latency", { p95_ms: 50 })).toEqual(["p95_ms"]);
    expect(validateSignalParams("timeout", { count: 0 })).toEqual(["count"]);
    expect(validateSignalParams("volume", { min_requests: 10, max_requests: 10 })).toEqual(["max_requests"]);
    expect(validateSignalParams("volume", { max_requests: 500 })).toEqual([]);
    expect(validateSignalParams("volume", {})).toEqual(["min_requests"]);
  });

  it("the params sent to the API carry only the declared fields, as whole numbers", () => {
    expect(buildSignalParams("latency", { p95_ms: "2000", minutes: "10", min_requests: "10", unknown: "1" }))
      .toEqual({ p95_ms: 2000, minutes: 10, min_requests: 10 });
    expect(buildSignalParams("timeout", { count: "3" })).toEqual({ count: 3 });
    expect(buildSignalParams("volume", { min_requests: "abc" })).toEqual({});
  });

  it("every param field has a label and every kind a hint, in both languages", () => {
    for (const fields of Object.values(SIGNAL_PARAM_FIELDS)) {
      for (const field of fields) {
        const key = paramKey(field.name);
        expect(doctor[key as keyof typeof doctor]).toBeTruthy();
        expect(ptBR[key as keyof typeof ptBR]).toBeTruthy(); // english-ok: pt-BR translation assertion
      }
    }
    for (const kind of Object.keys(SIGNAL_PARAM_FIELDS)) {
      const hint = `site.doctor.signal.hint.${kind}` as keyof typeof doctor;
      expect(doctor[hint]).toBeTruthy();
      expect(ptBR[hint as keyof typeof ptBR]).toBeTruthy(); // english-ok: pt-BR translation assertion
    }
  });

  it("the screen texts exist in both languages", () => {
    const keys = [
      "site.doctor.signals.pageTitle", "site.doctor.signals.intro", "site.doctor.signals.readingUntil", "site.doctor.signals.readingNow",
      "site.doctor.signals.connectorStopped", "site.doctor.signals.noConnector", "site.doctor.signals.metricsOnly", "site.doctor.signals.volumeNeedsRange",
      "site.doctor.signals.default", "site.doctor.signals.save", "site.doctor.signals.restore", "site.doctor.signals.unavailable",
      "site.doctor.signals.error.range", "site.doctor.signals.error.invalid", "site.doctor.integrations.signals",
    ] as const;
    for (const key of keys) {
      expect(doctor[key]).toBeTruthy();
      expect(ptBR[key]).toBeTruthy(); // english-ok: pt-BR translation assertion
    }
  });

  it("the example settings payload of the written contract renders item by item", () => {
    // Example payload (spec section 7.1), marked as an example until the B5 OpenAPI replaces it.
    const example = {
      connector: { id: "0b7f36d8-0000-4000-8000-000000000001", status: "active", last_sync_at: "2026-12-17T12:00:00Z", read_until: "2026-12-17T11:55:00Z", reading: true },
      items: [
        { kind: "latency", enabled: true, customized: false, params: { p95_ms: 2000, minutes: 10, min_requests: 10 }, defaults: { p95_ms: 2000, minutes: 10, min_requests: 10 } },
        { kind: "stopped", enabled: false, customized: false, params: { minutes: 30 }, defaults: { minutes: 30 } },
      ],
    };
    expect(example.items.every((item) => kindKey(item.kind) !== null)).toBe(true);
    expect(example.connector.reading).toBe(true);
  });
});
