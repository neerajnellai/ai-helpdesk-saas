import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const generateAIDraft = createServerFn({ method: "POST" })
  .validator(
    z.object({
      subject: z.string(),
      customerName: z.string(),
      customerEmail: z.string(),
      messages: z.array(
        z.object({
          senderType: z.string(),
          senderName: z.string(),
          body: z.string(),
          messageType: z.string(),
        })
      ),
    })
  )
  .handler(async ({ data }) => {
    const Anthropic = (await import("@anthropic-ai/sdk")).default;
    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

    const thread = data.messages
      .filter((m) => m.messageType === "REPLY" || m.messageType === "NOTE")
      .map((m) => `[${m.senderType === "AGENT" ? "Agent" : "Customer"} - ${m.senderName}]: ${m.body}`)
      .join("\n\n");

    const prompt = `You are a helpful customer support agent. Draft a professional, empathetic reply to this support ticket.

Ticket subject: ${data.subject}
Customer: ${data.customerName} (${data.customerEmail})

Conversation history:
${thread || "(No messages yet — this is the opening response)"}

Write a concise, friendly reply to the customer. Do not include a subject line or greeting opener like "Dear" — start directly with the response content. Do not add placeholder text like [Agent Name].`;

    const response = await client.messages.create({
      model: "claude-opus-4-8",
      max_tokens: 1024,
      thinking: { type: "adaptive" },
      messages: [{ role: "user", content: prompt }],
    });

    const text = response.content.find((b) => b.type === "text");
    return { draft: text?.text ?? "" };
  });

export const chatWithAI = createServerFn({ method: "POST" })
  .validator(
    z.object({
      history: z.array(
        z.object({
          role: z.enum(["user", "assistant"]),
          content: z.string(),
        })
      ),
    })
  )
  .handler(async ({ data }) => {
    const Anthropic = (await import("@anthropic-ai/sdk")).default;
    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

    const response = await client.messages.create({
      model: "claude-opus-4-8",
      max_tokens: 512,
      system:
        "You are a friendly and helpful customer support assistant for LuminaDesk. Help customers with their questions concisely. If you cannot fully resolve their issue, suggest they submit a support ticket via the portal. Keep responses short and conversational.",
      messages: data.history,
    });

    const text = response.content.find((b) => b.type === "text");
    return { reply: text?.text ?? "Sorry, I couldn't generate a response. Please try again." };
  });
