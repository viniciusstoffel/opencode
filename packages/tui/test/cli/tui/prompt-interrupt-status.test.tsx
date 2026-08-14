/** @jsxImportSource @opentui/solid */
import { RGBA } from "@opentui/core"
import { testRender } from "@opentui/solid"
import { expect, test } from "bun:test"
import { createSignal } from "solid-js"
import { PromptInterruptStatus } from "../../../src/component/prompt"

test("interrupt status flashes when animated", async () => {
  const [armed, setArmed] = createSignal(true)
  const [animations, setAnimations] = createSignal(false)
  const text = RGBA.fromHex("#ffffff")
  const subdued = RGBA.fromHex("#808080")
  const warning = RGBA.fromHex("#fbbf24")
  const flash = RGBA.fromHex("#fde68a")
  const app = await testRender(
    () => (
      <PromptInterruptStatus
        armed={armed()}
        animations={animations()}
        text={text}
        subdued={subdued}
        warning={warning}
        flash={flash}
      />
    ),
    { width: 30, height: 1 },
  )

  try {
    await app.renderOnce()
    const spans = app.renderer.currentRenderBuffer.getSpanLines()[0].spans

    expect(spans.map((span) => span.text).join("")).toContain("esc again to interrupt")
    expect(spans.filter((span) => span.text.trim()).every((span) => span.fg.equals(warning))).toBeTrue()
    setArmed(false)
    setAnimations(true)
    await app.renderOnce()
    setArmed(true)
    await app.renderOnce()
    expect(
      app.renderer.currentRenderBuffer
        .getSpanLines()[0]
        .spans.filter((span) => span.text.trim())
        .every((span) => !span.fg.equals(warning)),
    ).toBeTrue()
  } finally {
    app.renderer.destroy()
  }
})
