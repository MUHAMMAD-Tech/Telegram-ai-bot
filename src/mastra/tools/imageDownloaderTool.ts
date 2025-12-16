import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import axios from "axios";
import * as fs from "fs";
import * as path from "path";

const SUPPORTED_IMAGE_PLATFORMS = [
  "instagram.com",
  "pinterest.com",
  "twitter.com", "x.com",
  "facebook.com",
  "imgur.com",
  "unsplash.com",
  "pexels.com",
  "flickr.com",
];

export const imageDownloaderTool = createTool({
  id: "image-downloader",
  description: `Rasm yuklab olish tooli. To'g'ridan-to'g'ri rasm URL laridan yoki qo'llab-quvvatlanadigan platformalardan rasmlarni yuklab oladi. Foydalanuvchi rasm linkini yuborganda bu tooldan foydalaning.`,
  
  inputSchema: z.object({
    url: z.string().url().describe("Rasm linki"),
  }),
  
  outputSchema: z.object({
    success: z.boolean(),
    imagePath: z.string().optional(),
    fileSize: z.string().optional(),
    format: z.string().optional(),
    error: z.string().optional(),
  }),
  
  execute: async ({ context, mastra }) => {
    const logger = mastra?.getLogger();
    logger?.info("🖼️ [ImageDownloader] Yuklab olish boshlandi:", { url: context.url });
    
    try {
      const downloadDir = "/tmp/downloads/images";
      if (!fs.existsSync(downloadDir)) {
        fs.mkdirSync(downloadDir, { recursive: true });
      }
      
      let imageUrl = context.url;
      
      const response = await axios({
        method: 'GET',
        url: imageUrl,
        responseType: 'arraybuffer',
        timeout: 60000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        },
        maxContentLength: 20 * 1024 * 1024,
      });
      
      const contentType = response.headers['content-type'] || '';
      let extension = '.jpg';
      if (contentType.includes('png')) extension = '.png';
      else if (contentType.includes('gif')) extension = '.gif';
      else if (contentType.includes('webp')) extension = '.webp';
      else if (contentType.includes('jpeg') || contentType.includes('jpg')) extension = '.jpg';
      
      const timestamp = Date.now();
      const fileName = `image_${timestamp}${extension}`;
      const imagePath = path.join(downloadDir, fileName);
      
      fs.writeFileSync(imagePath, response.data);
      
      const stats = fs.statSync(imagePath);
      const fileSizeKB = (stats.size / 1024).toFixed(2);
      
      logger?.info("✅ [ImageDownloader] Muvaffaqiyatli yuklandi:", { 
        imagePath, 
        fileSize: `${fileSizeKB} KB`,
        format: extension.replace('.', '').toUpperCase()
      });
      
      return {
        success: true,
        imagePath,
        fileSize: `${fileSizeKB} KB`,
        format: extension.replace('.', '').toUpperCase(),
      };
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      logger?.error("❌ [ImageDownloader] Xatolik:", { error: errorMessage });
      
      return {
        success: false,
        error: `Rasm yuklab olishda xatolik: ${errorMessage}`,
      };
    }
  },
});
