import "dotenv/config";
import express from "express";
import type { NextFunction, Request, Response } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import {
  buildGeneratePrompt,
  buildIntegratePrompt,
  formatGeminiError,
  runSuggestIndicators,
  streamLessonToWriter,
  validateGeneratePayload,
  validateIntegratePayload,
  validateSuggestPayload,
} from "./api/_lib/geminiLesson.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function createServer() {
  const app = express();
  app.use(express.json({ limit: "2mb" }));

  // Return clean JSON error on malformed JSON request bodies
  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (err instanceof SyntaxError && "body" in err) {
      res.status(400).json({ error: "Dữ liệu yêu cầu không hợp lệ." });
      return;
    }
    next(err);
  });

  // Health check
  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // 1. Stream generate a complete CV 5512 lesson plan
  app.post("/api/lesson-plan/generate", async (req: Request, res: Response) => {
    const validated = validateGeneratePayload(req.body);
    if (!validated.ok) {
      res.status(400).json({ error: validated.error });
      return;
    }

    const prompt = buildGeneratePrompt(validated.data);
    let clientClosed = false;
    req.on("close", () => {
      clientClosed = true;
    });

    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");

    try {
      await streamLessonToWriter(
        prompt,
        (payload) => {
          if (!clientClosed && !res.writableEnded) {
            res.write(`data: ${JSON.stringify(payload)}\n\n`);
          }
        },
        () => clientClosed || res.writableEnded
      );
      if (!clientClosed && !res.writableEnded) {
        res.end();
      }
    } catch (err) {
      const formatted = formatGeminiError(err);
      if (!clientClosed && !res.writableEnded) {
        res.write(`data: ${JSON.stringify({ error: formatted.message })}\n\n`);
        res.end();
      }
    }
  });

  // 2. Stream integrate NLS, ATM & NL AI into an existing lesson plan
  app.post("/api/lesson-plan/integrate", async (req: Request, res: Response) => {
    const validated = validateIntegratePayload(req.body);
    if (!validated.ok) {
      res.status(400).json({ error: validated.error });
      return;
    }

    const prompt = buildIntegratePrompt(validated.data);
    let clientClosed = false;
    req.on("close", () => {
      clientClosed = true;
    });

    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");

    try {
      await streamLessonToWriter(
        prompt,
        (payload) => {
          if (!clientClosed && !res.writableEnded) {
            res.write(`data: ${JSON.stringify(payload)}\n\n`);
          }
        },
        () => clientClosed || res.writableEnded
      );
      if (!clientClosed && !res.writableEnded) {
        res.end();
      }
    } catch (err) {
      const formatted = formatGeminiError(err);
      if (!clientClosed && !res.writableEnded) {
        res.write(`data: ${JSON.stringify({ error: formatted.message })}\n\n`);
        res.end();
      }
    }
  });

  // 3. AI Suggest NLS, ATM & NL AI indicators
  app.post("/api/lesson-plan/suggest-indicators", async (req: Request, res: Response) => {
    const validated = validateSuggestPayload(req.body);
    if (!validated.ok) {
      res.status(400).json({ error: validated.error });
      return;
    }

    try {
      const parsed = await runSuggestIndicators(validated.data);
      res.json(parsed);
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Catch-all JSON 404 for unknown /api routes
  app.all("/api/*", (_req: Request, res: Response) => {
    res.status(404).json({
      error: "Đường dẫn API không tồn tại trên máy chủ (404).",
    });
  });

  // Vite middleware in development, static files in production / built preview
  const distPath = path.resolve(__dirname, "dist");
  const hasBuiltDist = fs.existsSync(path.join(distPath, "index.html"));
  const useViteDev =
    process.env.NODE_ENV === "development" ||
    (process.env.NODE_ENV !== "production" && !hasBuiltDist);

  if (useViteDev) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distPath));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  const envPort = Number(process.env.PORT);
  const nginxPort = Number(process.env.NGINX_PORT);
  const defaultAppPort = Number(process.env.DEFAULT_APP_PORT) || 3000;
  const PORT = envPort && envPort !== nginxPort ? envPort : defaultAppPort;

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
