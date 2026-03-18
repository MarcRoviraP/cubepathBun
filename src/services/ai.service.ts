import { openrouter } from "../config/openrouter";

export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export class AIService {
  static async streamChat(messages: ChatMessage[], modelId: string = "openrouter/free") {
    try {
      const stream = await openrouter.chat.send({
        chatGenerationParams: {
          model: modelId,
          messages: messages as any,
          stream: true,
        }
      });

      return stream;
    } catch (error: any) {
      console.error("Error in AIService.streamChat:", error);
      
      // Manejar errores de OpenRouter
      if (error.statusCode === 429) {
        throw new Error("Límite de peticiones alcanzado (429). Por favor, espera un poco o añade una API key con créditos.");
      }
      
      throw new Error(error.message || "Error al conectar con la IA");
    }
  }
}
