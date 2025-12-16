import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import { exec } from "child_process";
import { promisify } from "util";
import * as fs from "fs";
import * as path from "path";

const execAsync = promisify(exec);

const SUPPORTED_PLATFORMS = [
  "youtube.com", "youtu.be",
  "tiktok.com",
  "instagram.com",
  "facebook.com", "fb.watch",
  "twitter.com", "x.com",
  "vimeo.com",
  "dailymotion.com",
  "twitch.tv",
  "reddit.com",
  "pinterest.com",
  "linkedin.com",
  "snapchat.com",
  "bilibili.com",
  "rumble.com",
  "ok.ru",
  "vk.com"
];

export const videoDownloaderTool = createTool({
  id: "video-downloader",
  description: `Video yuklab olish tooli. Quyidagi platformalardan video yuklab oladi: ${SUPPORTED_PLATFORMS.join(", ")}. Foydalanuvchi video linkini yuborganda bu tooldan foydalaning.`,
  
  inputSchema: z.object({
    url: z.string().url().describe("Video linki (YouTube, TikTok, Instagram, Facebook, Twitter va boshqalar)"),
    quality: z.enum(["best", "720p", "480p", "360p"]).optional().default("best").describe("Video sifati"),
  }),
  
  outputSchema: z.object({
    success: z.boolean(),
    videoPath: z.string().optional(),
    title: z.string().optional(),
    duration: z.string().optional(),
    fileSize: z.string().optional(),
    platform: z.string().optional(),
    error: z.string().optional(),
  }),
  
  execute: async ({ context, mastra }) => {
    const logger = mastra?.getLogger();
    logger?.info("🎬 [VideoDownloader] Yuklab olish boshlandi:", { url: context.url, quality: context.quality });
    
    try {
      const downloadDir = "/tmp/downloads";
      if (!fs.existsSync(downloadDir)) {
        fs.mkdirSync(downloadDir, { recursive: true });
      }
      
      const platform = SUPPORTED_PLATFORMS.find(p => context.url.includes(p)) || "unknown";
      logger?.info("📍 [VideoDownloader] Platforma aniqlandi:", { platform });
      
      const timestamp = Date.now();
      const outputTemplate = path.join(downloadDir, `video_${timestamp}_%(title).50s.%(ext)s`);
      
      let formatOption = "-f best[ext=mp4]/best";
      if (context.quality === "720p") {
        formatOption = "-f best[height<=720][ext=mp4]/best[height<=720]/best";
      } else if (context.quality === "480p") {
        formatOption = "-f best[height<=480][ext=mp4]/best[height<=480]/best";
      } else if (context.quality === "360p") {
        formatOption = "-f best[height<=360][ext=mp4]/best[height<=360]/best";
      }
      
      const infoCmd = `yt-dlp --print title --print duration_string --no-download "${context.url}"`;
      logger?.info("📝 [VideoDownloader] Ma'lumot olish:", { cmd: infoCmd });
      
      let title = "Video";
      let duration = "Noma'lum";
      
      try {
        const { stdout: infoOutput } = await execAsync(infoCmd, { timeout: 30000 });
        const lines = infoOutput.trim().split("\n");
        title = lines[0] || "Video";
        duration = lines[1] || "Noma'lum";
      } catch (infoError) {
        logger?.warn("⚠️ [VideoDownloader] Ma'lumot olishda xatolik, davom etamiz");
      }
      
      const downloadCmd = `yt-dlp ${formatOption} --no-playlist --max-filesize 50M -o "${outputTemplate}" "${context.url}"`;
      logger?.info("⬇️ [VideoDownloader] Yuklab olish:", { cmd: downloadCmd });
      
      const { stdout, stderr } = await execAsync(downloadCmd, { timeout: 300000 });
      logger?.info("📄 [VideoDownloader] Natija:", { stdout: stdout.substring(0, 500) });
      
      const files = fs.readdirSync(downloadDir);
      const videoFile = files.find(f => f.startsWith(`video_${timestamp}`));
      
      if (!videoFile) {
        throw new Error("Video fayl topilmadi");
      }
      
      const videoPath = path.join(downloadDir, videoFile);
      const stats = fs.statSync(videoPath);
      const fileSizeMB = (stats.size / (1024 * 1024)).toFixed(2);
      
      logger?.info("✅ [VideoDownloader] Muvaffaqiyatli yuklandi:", { 
        videoPath, 
        fileSize: `${fileSizeMB} MB`,
        title,
        duration 
      });
      
      return {
        success: true,
        videoPath,
        title,
        duration,
        fileSize: `${fileSizeMB} MB`,
        platform,
      };
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      logger?.error("❌ [VideoDownloader] Xatolik:", { error: errorMessage });
      
      return {
        success: false,
        error: `Video yuklab olishda xatolik: ${errorMessage}`,
      };
    }
  },
});
