export interface StreamCallbacks {
  onChunk: (chunkText: string) => void;
  onStatus?: (statusText: string) => void;
  onDone: () => void;
  onError: (message: string) => void;
}

export function resolveApiUrl(endpoint: string): string {
  const cleanPath = endpoint.replace(/^\/+/, "");
  const baseDir =
    window.location.origin + window.location.pathname.replace(/[^/]*$/, "");
  return new URL(cleanPath, baseDir).toString();
}

function processSseFrame(
  rawPart: string,
  callbacks: StreamCallbacks
): "continue" | "stop" {
  const lines = rawPart
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.startsWith("data:"));

  for (const line of lines) {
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
        return "stop";
      }
      if (parsed.status) {
        callbacks.onStatus?.(parsed.status);
      }
      if (parsed.text) {
        callbacks.onChunk(parsed.text);
      }
      if (parsed.done) {
        callbacks.onDone();
        return "stop";
      }
    } catch {
      // Skip malformed partial frame
    }
  }
  return "continue";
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
    const targetUrl = resolveApiUrl(endpoint);
    const response = await fetch(targetUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal,
    });

    if (!response.ok) {
      let errMsg = `Lỗi máy chủ (${response.status})`;
      let hasJsonError = false;
      try {
        const data = await response.json();
        if (data?.error) {
          errMsg = data.error;
          hasJsonError = true;
        }
      } catch {
        // Ignore JSON parse error
      }
      if (response.status === 404 && !hasJsonError) {
        errMsg = `Không kết nối được API máy chủ (${response.url || targetUrl} · HTTP 404). Máy chủ backend chưa chạy tại địa chỉ này — nếu thầy/cô đang mở bản chia sẻ tĩnh, hãy chạy trực tiếp trong bản xem trước hoặc xuất bản kèm máy chủ Node.`;
      }
      callbacks.onError(errMsg);
      return;
    }

    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("text/html")) {
      callbacks.onError(
        `Máy chủ trả về trang HTML thay vì luồng API (${response.url || targetUrl}). Vui lòng kiểm tra cấu hình triển khai API trên máy chủ.`
      );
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

      buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, "\n");
      const parts = buffer.split("\n\n");
      buffer = parts.pop() ?? "";

      for (const part of parts) {
        if (processSseFrame(part, callbacks) === "stop") {
          return;
        }
      }
    }

    // Flush any remaining buffered frame when stream ends without trailing blank line
    buffer += decoder.decode().replace(/\r\n/g, "\n");
    if (buffer.trim()) {
      if (processSseFrame(buffer, callbacks) === "stop") {
        return;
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
