import { describe, expect, it } from "vitest";
import { webhookErrorHint } from "./webhook";

describe("webhookErrorHint", () => {
  it("explains how to retry a test webhook, including paths with leading slashes", () => {
    expect(webhookErrorHint(404, " /webhook-test/echo ")).toContain("Listen for test event");
  });

  it.each(["echo", "webhook/echo", "foo/webhook-test/echo"])(
    "points to workflow publication for production path %s",
    (path) => {
      expect(webhookErrorHint(404, path)).toContain("Publicá");
    },
  );

  it.each([401, 403])("points to credentials on HTTP %i", (status) => {
    expect(webhookErrorHint(status, "echo")).toContain("credenciales");
  });

  it("points to execution logs for server errors", () => {
    expect(webhookErrorHint(500, "echo")).toContain("ejecuciones");
  });
});
