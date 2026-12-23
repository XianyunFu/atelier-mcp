import { friendlyMessage } from "../errors.js";

export function okResult(payload: Record<string, unknown>, summary: string) {
  const body = { ...payload, summary };
  return {
    content: [
      {
        type: "text" as const,
        text: `${JSON.stringify(body, null, 2)}\n\n${summary}`,
      },
    ],
    structuredContent: body,
  };
}

export function errorResult(error: unknown) {
  const message = friendlyMessage(error);
  return {
    content: [{ type: "text" as const, text: message }],
    isError: true as const,
  };
}
