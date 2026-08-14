import path from "node:path"
import { describe, expect, test } from "bun:test"

describe("mcp session recovery", () => {
  test("surfaces a session-bound 404 as an error without auto-reinitializing", async () => {
    const child = Bun.spawn([process.execPath, path.join(import.meta.dir, "../fixture/mcp-session-recovery.ts")], {
      cwd: path.join(import.meta.dir, "../.."),
      stdout: "pipe",
      stderr: "pipe",
    })
    const [code, stdout, stderr] = await Promise.all([
      child.exited,
      Bun.readableStreamToText(child.stdout),
      Bun.readableStreamToText(child.stderr),
    ])

    expect(code, stderr).toBe(0)
    expect(JSON.parse(stdout)).toEqual({
      posts: [
        { method: "initialize", session: null },
        { method: "notifications/initialized", session: "expired" },
        { method: "ping", session: "expired" },
      ],
      error: { status: 404, message: "Error POSTing to endpoint: Session not found" },
    })
  })
})
