import { openrouter } from "../config/openrouter";

export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export class AIService {
  static async streamChat(messages: ChatMessage[]) {
    try {
      const stream = await openrouter.chat.send({
        chatGenerationParams: {
          model: "openrouter/free", // Usamos el modelo free que pidió el usuario
          messages: messages as any,
          stream: true,
        }
      });

      return stream;
    } catch (error: any) {
      console.error("Error in AIService.streamChat:", error.message || error);
      throw error;
    }
  }
}
