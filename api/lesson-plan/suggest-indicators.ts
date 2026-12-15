import {
  formatGeminiError,
  runSuggestIndicators,
  validateSuggestPayload,
} from "../_lib/geminiLesson.js";

export async function POST(request: Request): Promise<Response> {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return Response.json(
      { error: "Dữ liệu yêu cầu không hợp lệ." },
      { status: 400 }
    );
  }

  const validated = validateSuggestPayload(rawBody);
  if (!validated.ok) {
    return Response.json({ error: validated.error }, { status: 400 });
  }

  try {
    const parsed = await runSuggestIndicators(validated.data);
    return Response.json(parsed);
  } catch (err) {
    const formatted = formatGeminiError(err);
    return Response.json({ error: formatted.message }, { status: formatted.status });
  }
}
