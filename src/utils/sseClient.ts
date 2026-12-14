export interface StreamCallbacks {
  onChunk: (chunkText: string) => void;
  onStatus?: (statusText: string) => void;
  onDone: () => void;
  onError: (message: string) => void;
}

/**
 * Đọc luồng Server-Sent Events (SSE) từ các API tạo/tích hợp giáo án trên server.
 */
export async function streamLessonApi(
  endpoint: string,
  payload: Record<string, unknown>,
  callbacks: StreamCallbacks,
  signal?: AbortSignal
): Promise<void> {
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal,
    });

    if (!response.ok) {
      let errMsg =
        response.status === 404
          ? "Không tìm thấy dịch vụ máy chủ (404). Vui lòng tải lại trang hoặc nhấn Thử lại sau vài giây."
          : `Lỗi máy chủ (${response.status})`;
      try {
        const data = await response.json();
        if (data?.error) errMsg = data.error;
      } catch {
        // Ignore JSON parse error
      }
      callbacks.onError(errMsg);
      return;
    }

    if (!response.body) {
      callbacks.onError("Không nhận được luồng dữ liệu phản hồi từ máy chủ.");
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder("utf-8");
    let buffer = "";

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const parts = buffer.split("\n\n");
      buffer = parts.pop() ?? "";

      for (const part of parts) {
        const line = part.trim();
        if (!line.startsWith("data:")) continue;
        const jsonText = line.slice(5).trim();
        if (!jsonText) continue;

        try {
          const parsed = JSON.parse(jsonText) as {
            text?: string;
            status?: string;
            done?: boolean;
            error?: string;
          };
          if (parsed.error) {
            callbacks.onError(parsed.error);
            return;
          }
          if (parsed.status) {
            callbacks.onStatus?.(parsed.status);
          }
          if (parsed.text) {
            callbacks.onChunk(parsed.text);
          }
          if (parsed.done) {
            callbacks.onDone();
            return;
          }
        } catch {
          // Skip malformed partial frame
        }
      }
    }

    callbacks.onDone();
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      callbacks.onDone();
      return;
    }
    callbacks.onError(
      err instanceof Error ? err.message : "Đã xảy ra lỗi kết nối mạng."
    );
  }
}
