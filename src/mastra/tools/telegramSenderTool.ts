import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import TelegramBot from "node-telegram-bot-api";
import * as fs from "fs";

export const telegramSenderTool = createTool({
  id: "telegram-sender",
  description: "Telegramga xabar, video yoki rasm yuborish tooli. Foydalanuvchiga javob yuborish kerak bo'lganda bu tooldan foydalaning.",
  
  inputSchema: z.object({
    chatId: z.union([z.string(), z.number()]).describe("Telegram chat ID"),
    messageType: z.enum(["text", "video", "photo"]).describe("Xabar turi: text, video yoki photo"),
    content: z.string().describe("Matn xabari yoki fayl yo'li"),
    caption: z.string().optional().describe("Video yoki rasm uchun qo'shimcha izoh"),
    replyToMessageId: z.number().optional().describe("Javob beriladigan xabar ID"),
  }),
  
  outputSchema: z.object({
    success: z.boolean(),
    messageId: z.number().optional(),
    error: z.string().optional(),
  }),
  
  execute: async ({ context, mastra }) => {
    const logger = mastra?.getLogger();
    logger?.info("📤 [TelegramSender] Yuborish boshlandi:", { 
      chatId: context.chatId, 
      messageType: context.messageType 
    });
    
    try {
      const botToken = process.env.TELEGRAM_BOT_TOKEN;
      if (!botToken) {
        throw new Error("TELEGRAM_BOT_TOKEN topilmadi");
      }
      
      const bot = new TelegramBot(botToken);
      let result: TelegramBot.Message;
      
      const options: TelegramBot.SendMessageOptions = {};
      if (context.replyToMessageId) {
        options.reply_to_message_id = context.replyToMessageId;
      }
      
      if (context.messageType === "text") {
        logger?.info("📝 [TelegramSender] Matn yuborilmoqda...");
        result = await bot.sendMessage(context.chatId, context.content, {
          ...options,
          parse_mode: "HTML",
        });
        
      } else if (context.messageType === "video") {
        logger?.info("🎬 [TelegramSender] Video yuborilmoqda...");
        
        if (!fs.existsSync(context.content)) {
          throw new Error(`Video fayl topilmadi: ${context.content}`);
        }
        
        const videoStream = fs.createReadStream(context.content);
        result = await bot.sendVideo(context.chatId, videoStream, {
          ...options,
          caption: context.caption || "",
        });
        
        fs.unlinkSync(context.content);
        logger?.info("🗑️ [TelegramSender] Vaqtinchalik fayl o'chirildi");
        
      } else if (context.messageType === "photo") {
        logger?.info("🖼️ [TelegramSender] Rasm yuborilmoqda...");
        
        if (!fs.existsSync(context.content)) {
          throw new Error(`Rasm fayl topilmadi: ${context.content}`);
        }
        
        const photoStream = fs.createReadStream(context.content);
        result = await bot.sendPhoto(context.chatId, photoStream, {
          ...options,
          caption: context.caption || "",
        });
        
        fs.unlinkSync(context.content);
        logger?.info("🗑️ [TelegramSender] Vaqtinchalik fayl o'chirildi");
        
      } else {
        throw new Error(`Noma'lum xabar turi: ${context.messageType}`);
      }
      
      logger?.info("✅ [TelegramSender] Muvaffaqiyatli yuborildi:", { messageId: result.message_id });
      
      return {
        success: true,
        messageId: result.message_id,
      };
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      logger?.error("❌ [TelegramSender] Xatolik:", { error: errorMessage });
      
      return {
        success: false,
        error: `Telegramga yuborishda xatolik: ${errorMessage}`,
      };
    }
  },
});
