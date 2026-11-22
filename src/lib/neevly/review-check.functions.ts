import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import {
  REVIEW_CHECK_INSTRUCTIONS,
  REVIEW_CHECK_JSON_SCHEMA,
  REVIEW_CHECK_MAX_CHARS,
  reviewCheckSchema,
  type ReviewCheckResult,
} from "./review-check";

function sameText(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Asks the AI model to list missing verification details and summarise one submitted review. */
export const checkReviewWithAi = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) =>
    z
      .object({
        text: z.string().trim().min(20).max(REVIEW_CHECK_MAX_CHARS),
        passcode: z.string().max(200).optional(),
      })
      .parse(input),
  )
  .handler(async ({ data }): Promise<ReviewCheckResult> => {
    // Locked: only requests carrying the owner's private passcode run (fails closed if it isn't set).
    const required = process.env["REVIEW_MANAGER_PASSCODE"];
    if (!required) return { ok: false, error: "locked", message: "The AI check isn't set up yet." };
    if (!sameText(data.passcode ?? "", required)) {
      return { ok: false, error: "locked", message: "That passcode doesn't unlock the AI check." };
    }

    const { generateResponse, GatewayError, RateLimitError, PaymentRequiredError } = await import("@lovable.dev/ai-gateway");
    try {
      const res = await generateResponse({
        model: "openai/gpt-6-astra",
        instructions: REVIEW_CHECK_INSTRUCTIONS,
        input: [{ role: "user", content: `Submitted review:\n<<<\n${data.text}\n>>>` }],
        text: { format: { type: "json_schema", name: "review_check", strict: true, schema: REVIEW_CHECK_JSON_SCHEMA } },
        max_output_tokens: 1200,
      });
      let text = "";
      let refusal = "";
      for (const item of res.output ?? []) {
        if (item.type !== "message") continue;
        for (const c of item.content) {
          if (c.type === "output_text") text += c.text;
          else if (c.type === "refusal") refusal += c.refusal;
        }
      }
      if (!text) {
        return { ok: false, error: "refused", message: refusal || "The AI didn't return a check for this review." };
      }
      const parsed = reviewCheckSchema.safeParse(JSON.parse(text));
      if (!parsed.success) return { ok: false, error: "failed", message: "The AI returned an unreadable check. Try again." };
      return { ok: true, check: parsed.data };
    } catch (e) {
      if (e instanceof RateLimitError) return { ok: false, error: "busy", message: "The AI is busy right now. Wait a minute and try again." };
      if (e instanceof PaymentRequiredError) return { ok: false, error: "credits", message: "AI credits have run out. Add credits to use the checker." };
      if (e instanceof GatewayError) console.error("review check failed", e.code, e.httpStatus, e.ids);
      else console.error("review check failed", e);
      return { ok: false, error: "failed", message: "The AI check didn't work this time. Your review text is still here." };
    }
  });
