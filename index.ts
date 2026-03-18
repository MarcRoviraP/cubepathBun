import { AIService } from "./src/services/ai.service";

const server = Bun.serve({
  port: 3000,
  async fetch(request) {
    const url = new URL(request.url);

    // Servir Landing Page (GET /)
    if (url.pathname === "/" && request.method === "GET") {
      return new Response(Bun.file("./public/index.html"), {
        headers: { "Content-Type": "text/html" },
      });
    }

    // Endpoint de salud
    if (url.pathname === "/health") {
      return new Response(JSON.stringify({ status: "ok" }), {
        headers: { "Content-Type": "application/json" },
      });
    }

    // Endpoint de Chat (POST /chat)
    if (url.pathname === "/chat" && request.method === "POST") {
      try {
        const body = (await request.json()) as { messages: any[], model?: string };
        const { messages, model } = body;

        if (!messages || !Array.isArray(messages)) {
          return new Response(JSON.stringify({ error: "Messages array is required" }), {
            status: 400,
            headers: { "Content-Type": "application/json" },
          });
        }

        const stream = await AIService.streamChat(messages, model);

        // Convertir el stream de OpenRouter a un ReadableStream de Bun/Web
        const responseStream = new ReadableStream({
          async start(controller) {
            try {
              for await (const chunk of stream) {
                const content = chunk.choices[0]?.delta?.content;
                if (content) {
                  controller.enqueue(content);
                }

                if ((chunk as any).usage) {
                  console.log("\nReasoning tokens:", (chunk as any).usage.reasoningTokens);
                }
              }
              controller.close();
            } catch (err) {
              controller.error(err);
            }
          },
        });

        return new Response(responseStream, {
          headers: {
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
          },
        });
      } catch (error: any) {
        console.error("Chat Error:", error);
        return new Response(JSON.stringify({ error: error.message || "Internal Server Error" }), {
          status: error.statusCode || 500,
          headers: { "Content-Type": "application/json" },
        });
      }
    }

    return new Response("Not Found", { status: 404 });
  },
});

console.log(`🚀 API running at http://localhost:${server.port}`);