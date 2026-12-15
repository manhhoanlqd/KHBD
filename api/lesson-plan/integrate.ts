import {
  buildIntegratePrompt,
  createLessonSseResponse,
  validateIntegratePayload,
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

  const validated = validateIntegratePayload(rawBody);
  if (!validated.ok) {
    return Response.json({ error: validated.error }, { status: 400 });
  }

  const prompt = buildIntegratePrompt(validated.data);
  return createLessonSseResponse(prompt, request.signal);
}
