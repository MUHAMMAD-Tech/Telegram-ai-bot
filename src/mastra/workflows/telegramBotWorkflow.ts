import { createStep, createWorkflow } from "../inngest";
import { z } from "zod";
import { telegramBotAgent } from "../agents/telegramBotAgent";
import TelegramBot from "node-telegram-bot-api";

const processWithAgent = createStep({
  id: "process-with-agent",
  description: "Foydalanuvchi xabarini agent yordamida qayta ishlash va javob tayyorlash",
  
  inputSchema: z.object({
    chatId: z.union([z.string(), z.number()]).describe("Telegram chat ID"),
    userName: z.string().describe("Foydalanuvchi ismi"),
    message: z.string().describe("Foydalanuvchi xabari"),
    messageId: z.number().optional().describe("Xabar ID"),
  }),
  
  outputSchema: z.object({
    agentResponse: z.string(),
    chatId: z.union([z.string(), z.number()]),
    success: z.boolean(),
  }),
  
  execute: async ({ inputData, mastra }) => {
    const logger = mastra?.getLogger();
    logger?.info("🚀 [Step 1] Agent bilan ishlov berilmoqda...", { 
      chatId: inputData.chatId, 
      userName: inputData.userName,
      message: inputData.message?.substring(0, 100)
    });
    
    try {
      const prompt = `
Foydalanuvchi: ${inputData.userName}
Chat ID: ${inputData.chatId}
Xabar ID: ${inputData.messageId || "yo'q"}

Xabar: ${inputData.message}

Iltimos, foydalanuvchiga mos javob ber. Agar video yoki rasm linki bo'lsa, yuklab Telegramga yubor. Agar savol bo'lsa, javob ber.
`;
      
      const response = await telegramBotAgent.generateLegacy(
        [{ role: "user", content: prompt }],
        {
          resourceId: `telegram-${inputData.chatId}`,
          threadId: `chat-${inputData.chatId}`,
          maxSteps: 10,
        }
      );
      
      logger?.info("✅ [Step 1] Agent javobi tayyor:", { 
        responseLength: response.text?.length 
      });
      
      return {
        agentResponse: response.text || "Javob olishda xatolik yuz berdi.",
        chatId: inputData.chatId,
        success: true,
      };
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      logger?.error("❌ [Step 1] Xatolik:", { error: errorMessage });
      
      return {
        agentResponse: "Kechirasiz, xatolik yuz berdi. Iltimos, qayta urinib ko'ring.",
        chatId: inputData.chatId,
        success: false,
      };
    }
  },
});

const sendToTelegram = createStep({
  id: "send-to-telegram",
  description: "Agent javobini Telegramga yuborish",
  
  inputSchema: z.object({
    agentResponse: z.string(),
    chatId: z.union([z.string(), z.number()]),
    success: z.boolean(),
  }),
  
  outputSchema: z.object({
    sent: z.boolean(),
    messageId: z.number().optional(),
    error: z.string().optional(),
  }),
  
  execute: async ({ inputData, mastra }) => {
    const logger = mastra?.getLogger();
    logger?.info("📤 [Step 2] Telegramga yuborilmoqda...", { 
      chatId: inputData.chatId,
      responseLength: inputData.agentResponse?.length
    });
    
    try {
      const botToken = process.env.TELEGRAM_BOT_TOKEN;
      if (!botToken) {
        throw new Error("TELEGRAM_BOT_TOKEN topilmadi");
      }
      
      if (!inputData.agentResponse || inputData.agentResponse.trim() === "") {
        logger?.info("ℹ️ [Step 2] Agent toollar orqali javob yuborgan, qo'shimcha xabar kerak emas");
        return {
          sent: true,
        };
      }
      
      const toolUsageIndicators = [
        "video-downloader",
        "image-downloader", 
        "telegram-sender",
        "successfully sent",
        "muvaffaqiyatli yuborildi"
      ];
      
      const agentSentViaTools = toolUsageIndicators.some(
        indicator => inputData.agentResponse.toLowerCase().includes(indicator)
      );
      
      if (agentSentViaTools) {
        logger?.info("ℹ️ [Step 2] Agent allaqachon toollar orqali javob yuborgan");
        return {
          sent: true,
        };
      }
      
      const bot = new TelegramBot(botToken);
      
      const result = await bot.sendMessage(inputData.chatId, inputData.agentResponse, {
        parse_mode: "HTML",
      });
      
      logger?.info("✅ [Step 2] Muvaffaqiyatli yuborildi:", { messageId: result.message_id });
      
      return {
        sent: true,
        messageId: result.message_id,
      };
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      logger?.error("❌ [Step 2] Xatolik:", { error: errorMessage });
      
      return {
        sent: false,
        error: errorMessage,
      };
    }
  },
});

export const telegramBotWorkflow = createWorkflow({
  id: "telegram-bot-workflow",
  
  inputSchema: z.object({
    chatId: z.union([z.string(), z.number()]).describe("Telegram chat ID"),
    userName: z.string().describe("Foydalanuvchi ismi"),
    message: z.string().describe("Foydalanuvchi xabari"),
    messageId: z.number().optional().describe("Xabar ID"),
  }) as any,
  
  outputSchema: z.object({
    sent: z.boolean(),
    messageId: z.number().optional(),
    error: z.string().optional(),
  }),
})
  .then(processWithAgent as any)
  .then(sendToTelegram as any)
  .commit();
