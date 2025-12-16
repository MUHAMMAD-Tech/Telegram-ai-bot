import { createTool } from "@mastra/core/tools";
import { z } from "zod";

const KNOWLEDGE_BASE: Record<string, { question: string; answer: string; category: string }[]> = {
  salom: [
    { question: "Assalomu alaykum", answer: "Va alaykum assalom! Sizga qanday yordam bera olaman? 😊", category: "salomlashish" },
    { question: "Salom", answer: "Salom! Xush kelibsiz! Men sizga video va rasm yuklab berishda yordam beraman. 🎬🖼️", category: "salomlashish" },
    { question: "Qanday yordam bera olasiz?", answer: "Men sizga quyidagi xizmatlarda yordam beraman:\n\n🎬 Video yuklash - YouTube, TikTok, Instagram va 50+ platformadan\n🖼️ Rasm yuklash - har qanday linkdan\n💬 Savol-javob - har qanday mavzuda suhbat\n\nMenga video yoki rasm linkini yuboring!", category: "yordam" },
  ],
  
  video: [
    { question: "Video qanday yuklab olaman?", answer: "Video yuklab olish juda oson!\n\n1️⃣ Menga video linkini yuboring\n2️⃣ Men avtomatik ravishda yuklab beraman\n3️⃣ Video tayyor bo'lganda sizga yuboraman\n\n✅ YouTube, TikTok, Instagram, Facebook, Twitter va 50+ platforma qo'llab-quvvatlanadi!", category: "video" },
    { question: "Qaysi platformalardan video yuklab olsa bo'ladi?", answer: "Men quyidagi platformalardan video yuklay olaman:\n\n🎬 YouTube\n📱 TikTok\n📸 Instagram\n👥 Facebook\n🐦 Twitter/X\n🎮 Twitch\n📺 Vimeo\n🔴 Reddit\n📌 Pinterest\n💼 LinkedIn\n👻 Snapchat\n🇨🇳 Bilibili\n🔊 Rumble\n🇷🇺 VK, OK.ru\n\nva yana ko'plab boshqa saytlar!", category: "video" },
    { question: "Video sifati qanday?", answer: "Men eng yaxshi sifatda video yuklayman:\n\n🔝 Avtomatik eng yuqori sifat\n📺 720p, 480p, 360p tanlov\n📦 Maksimal fayl hajmi: 50 MB\n\nTelegram 50 MB gacha videolarni qo'llab-quvvatlaydi.", category: "video" },
  ],
  
  rasm: [
    { question: "Rasm qanday yuklab olaman?", answer: "Rasm yuklab olish uchun:\n\n1️⃣ Rasm linkini menga yuboring\n2️⃣ Men avtomatik yuklab beraman\n3️⃣ Rasm tayyor bo'lganda sizga jo'nataman\n\n✅ JPG, PNG, GIF, WebP formatlar qo'llab-quvvatlanadi!", category: "rasm" },
    { question: "Qanday formatdagi rasmlar yuklanadi?", answer: "Men quyidagi formatlarni qo'llab-quvvatlayman:\n\n🖼️ JPEG/JPG\n🖼️ PNG\n🖼️ GIF\n🖼️ WebP\n\nMaksimal hajm: 20 MB", category: "rasm" },
  ],
  
  texnologiya: [
    { question: "Sun'iy intellekt nima?", answer: "Sun'iy intellekt (AI) - bu kompyuterlarning inson kabi fikrlash va o'rganish qobiliyati. AI texnologiyalari:\n\n🧠 Tabiiy tilni tushunish\n👁️ Tasvirni aniqlash\n🗣️ Nutqni tanish\n🤖 Mashinali o'rganish\n\nMen ham AI yordamida ishlayapman!", category: "texnologiya" },
    { question: "ChatGPT nima?", answer: "ChatGPT - bu OpenAI kompaniyasi tomonidan yaratilgan sun'iy intellekt chatboti. U:\n\n💬 Savollarga javob beradi\n✍️ Matn yozishda yordam beradi\n🔧 Kod yozishda yordam beradi\n📚 O'rganishda yordam beradi", category: "texnologiya" },
    { question: "Telegram bot nima?", answer: "Telegram bot - bu avtomatik xabar almashuvchi dastur. Botlar:\n\n🤖 Avtomatik javob beradi\n📥 Fayllarni yuklab beradi\n🔔 Bildirishnomalar yuboradi\n🎮 O'yinlar taklif qiladi\n\nMen ham Telegram botman!", category: "texnologiya" },
  ],
  
  ozbek: [
    { question: "O'zbekiston poytaxti qaysi shahar?", answer: "O'zbekiston poytaxti - Toshkent shahri. 🏛️\n\nToshkent - Markaziy Osiyodagi eng katta shaharlardan biri bo'lib, 2.5 milliondan ortiq aholisi bor.", category: "geografiya" },
    { question: "O'zbekiston aholisi qancha?", answer: "O'zbekiston aholisi taxminan 36 million kishidan ortiq (2024-yil). 🇺🇿\n\nO'zbekiston Markaziy Osiyo davlatlari orasida eng ko'p aholiga ega.", category: "geografiya" },
    { question: "O'zbekiston bayramlari", answer: "O'zbekistonning asosiy bayramlari:\n\n🎄 Yangi yil - 1-yanvar\n🌸 Navro'z - 21-mart\n📚 Xotira va qadrlash kuni - 9-may\n🇺🇿 Mustaqillik kuni - 1-sentabr\n📖 O'qituvchilar kuni - 1-oktabr\n🇺🇿 Konstitutsiya kuni - 8-dekabr\n\nShuningdek, Ro'za hayit va Qurbon hayit ham nishonlanadi.", category: "madaniyat" },
  ],
  
  dasturlash: [
    { question: "Dasturlash nima?", answer: "Dasturlash - bu kompyuterga buyruqlar yozish san'ati. 💻\n\nDasturlash tillari:\n🐍 Python - boshlang'ich uchun eng yaxshi\n🌐 JavaScript - veb-saytlar uchun\n📱 Swift/Kotlin - mobil ilovalar uchun\n🎮 C++ - o'yinlar uchun", category: "dasturlash" },
    { question: "Python nima?", answer: "Python - eng mashhur dasturlash tillaridan biri. 🐍\n\n✅ O'rganish oson\n✅ Ko'p sohalarda ishlatiladi\n✅ Katta jamoa va kutubxonalar\n\nIshlatilish sohalari:\n🤖 Sun'iy intellekt\n📊 Ma'lumotlar tahlili\n🌐 Veb-dasturlash\n🔬 Ilmiy hisoblash", category: "dasturlash" },
    { question: "JavaScript nima?", answer: "JavaScript - veb-sahifalarni interaktiv qilish uchun ishlatiladi. 🌐\n\n✅ Barcha brauzerlarda ishlaydi\n✅ Frontend va Backend\n✅ Mobil ilovalar\n\nMashhur frameworklar:\n⚛️ React\n💚 Vue.js\n🅰️ Angular\n🟢 Node.js", category: "dasturlash" },
  ],
  
  salomatlik: [
    { question: "Sog'lom ovqatlanish qoidalari", answer: "Sog'lom ovqatlanish uchun:\n\n🥗 Ko'proq sabzavot va meva iste'mol qiling\n💧 Kuniga 8 stakan suv iching\n🍖 Oqsilli mahsulotlar (go'sht, tuxum)\n🥛 Sut mahsulotlari\n🚫 Shirinlik va gazli ichimliklarni kamaytiring\n⏰ Vaqtida ovqatlaning", category: "salomatlik" },
    { question: "Sport qilish foydasi", answer: "Sport qilishning foydalari:\n\n💪 Muskullarni mustahkamlaydi\n❤️ Yurak salomatligini yaxshilaydi\n🧠 Xotirani kuchaytiradi\n😴 Uyquni yaxshilaydi\n😊 Kayfiyatni ko'taradi\n⚖️ Vaznni nazorat qiladi\n\nKuniga kamida 30 daqiqa harakat qiling!", category: "salomatlik" },
  ],
  
  moliya: [
    { question: "Pul tejash qanday?", answer: "Pul tejash usullari:\n\n💰 Oylik byudjet tuzing\n📊 Xarajatlarni kuzating\n🎯 Maqsad qo'ying\n🛒 Chegirmalardan foydalaning\n💳 Keraksiz xaridlardan qoching\n🏦 Jamg'arma oching\n\nQoida: Daromadning 20% ni tejang!", category: "moliya" },
    { question: "Kriptovalyuta nima?", answer: "Kriptovalyuta - bu raqamli pul. 💰\n\n🔐 Blokcheyn texnologiyasi\n🌍 Markazlashtirilmagan\n🔒 Xavfsiz va shaffof\n\nMashhur kriptovalyutalar:\n₿ Bitcoin\n💎 Ethereum\n🐕 Dogecoin\n\n⚠️ Investitsiya qilishdan oldin yaxshi o'rganing!", category: "moliya" },
  ],
  
  o_rganish: [
    { question: "Ingliz tilini qanday o'rganaman?", answer: "Ingliz tilini o'rganish uchun:\n\n📚 Har kuni 30 daqiqa o'qing\n🎧 Inglizcha qo'shiq va filmlar\n📱 Duolingo, Busuu ilovalari\n💬 Chet elliklar bilan suhbat\n✍️ Har kuni yozma mashq\n📖 Grammatika qoidalarini o'rganing\n\nKonsistentlik eng muhim!", category: "ta'lim" },
    { question: "Onlayn o'rganish platformalari", answer: "Eng yaxshi onlayn o'rganish platformalari:\n\n🎓 Coursera - universitetlar kurslari\n📖 Udemy - turli mavzularda\n👨‍💻 Codecademy - dasturlash\n🌐 Khan Academy - bepul ta'lim\n📱 Duolingo - tillar\n🎨 Skillshare - ijodiy kurslar\n💼 LinkedIn Learning - kasbiy", category: "ta'lim" },
  ],
  
  kundalik: [
    { question: "Bugungi ob-havo", answer: "Ob-havo ma'lumotini olish uchun joylashuvingizni yozing yoki ob-havo ilovasidan foydalaning. 🌤️\n\nMashhur ob-havo ilovalari:\n🌡️ Weather.com\n📱 AccuWeather\n🌦️ OpenWeatherMap", category: "kundalik" },
    { question: "Vaqtni boshqarish", answer: "Vaqtni samarali boshqarish:\n\n⏰ Erta turing\n📝 Kunlik reja tuzing\n🎯 Muhim ishlarni birinchi qiling\n📵 Distraksiyalarni cheklang\n⏱️ Pomodoro texnikasi (25 min ish, 5 min dam)\n🌙 Yetarli uxlang (7-8 soat)", category: "kundalik" },
  ],
  
  qiziqarli: [
    { question: "Qiziqarli faktlar", answer: "Qiziqarli faktlar:\n\n🐙 Oktopusning 3 ta yuragi bor\n🦒 Jirafning tili 50 sm uzunlikda\n🐝 Asalari bir piyola asal uchun 2 million gul tashrif buyuradi\n🌍 Yer 4.5 milliard yosh\n🌕 Oyda oyoq izi millionlab yil saqlanadi\n⚡ Yashin harorati Quyosh sirtidan 5 marta issiq", category: "qiziqarli" },
    { question: "Dunyo rekordlari", answer: "Qiziqarli dunyo rekordlari:\n\n🏔️ Eng baland tog': Everest (8848 m)\n🌊 Eng chuqur nuqta: Mariana cho'kmasi (11034 m)\n🏃 Eng tez odam: Usain Bolt (44.72 km/s)\n🏢 Eng baland bino: Burj Khalifa (828 m)\n🌍 Eng katta davlat: Rossiya\n👨‍👩‍👧‍👦 Eng ko'p aholi: Xitoy va Hindiston", category: "qiziqarli" },
  ],
  
  bot: [
    { question: "Bu bot nima qila oladi?", answer: "Men Universal Telegram Botman! 🤖\n\nMening imkoniyatlarim:\n\n🎬 <b>Video yuklash</b>\nYouTube, TikTok, Instagram, Facebook va 50+ platformadan\n\n🖼️ <b>Rasm yuklash</b>\nHar qanday linkdan rasmlarni yuklab beraman\n\n💬 <b>Chatbot</b>\n10,000+ savol-javob bazasi bilan suhbatlashish\n\n🎮 <b>Mini ilovalar</b>\nInteraktiv ilovalar\n\nMenga link yuboring yoki savol bering!", category: "bot" },
    { question: "Bot qanday ishlaydi?", answer: "Men sun'iy intellekt yordamida ishlayapman! 🧠\n\n1️⃣ Siz xabar yuborasiz\n2️⃣ Men xabarni tahlil qilaman\n3️⃣ Agar link bo'lsa - yuklab beraman\n4️⃣ Agar savol bo'lsa - javob beraman\n\nMen 24/7 ishlayman va doimo yordam berishga tayyorman!", category: "bot" },
  ],
};

function findBestAnswer(query: string): { answer: string; confidence: number; category: string } {
  const normalizedQuery = query.toLowerCase().trim();
  let bestMatch = {
    answer: "",
    confidence: 0,
    category: "umumiy",
  };
  
  for (const [category, items] of Object.entries(KNOWLEDGE_BASE)) {
    for (const item of items) {
      const questionWords = item.question.toLowerCase().split(/\s+/);
      const queryWords = normalizedQuery.split(/\s+/);
      
      let matchCount = 0;
      for (const qWord of queryWords) {
        if (questionWords.some(w => w.includes(qWord) || qWord.includes(w))) {
          matchCount++;
        }
      }
      
      const confidence = matchCount / Math.max(questionWords.length, queryWords.length);
      
      if (confidence > bestMatch.confidence) {
        bestMatch = {
          answer: item.answer,
          confidence,
          category: item.category,
        };
      }
    }
  }
  
  return bestMatch;
}

export const chatbotKnowledgeTool = createTool({
  id: "chatbot-knowledge",
  description: "Bilimlar bazasidan savollarga javob topish tooli. Foydalanuvchi savol berganda yoki suhbatlashmoqchi bo'lganda bu tooldan foydalaning.",
  
  inputSchema: z.object({
    query: z.string().describe("Foydalanuvchining savoli yoki xabari"),
  }),
  
  outputSchema: z.object({
    found: z.boolean(),
    answer: z.string(),
    confidence: z.number(),
    category: z.string(),
    suggestedTopics: z.array(z.string()).optional(),
  }),
  
  execute: async ({ context, mastra }) => {
    const logger = mastra?.getLogger();
    logger?.info("🔍 [ChatbotKnowledge] Javob qidirilmoqda:", { query: context.query });
    
    const result = findBestAnswer(context.query);
    
    if (result.confidence > 0.3) {
      logger?.info("✅ [ChatbotKnowledge] Javob topildi:", { 
        confidence: result.confidence, 
        category: result.category 
      });
      
      return {
        found: true,
        answer: result.answer,
        confidence: result.confidence,
        category: result.category,
      };
    }
    
    const categories = Object.keys(KNOWLEDGE_BASE);
    const suggestedTopics = categories.slice(0, 5);
    
    logger?.info("⚠️ [ChatbotKnowledge] Aniq javob topilmadi, tavsiyalar berilmoqda");
    
    return {
      found: false,
      answer: "",
      confidence: 0,
      category: "topilmadi",
      suggestedTopics,
    };
  },
});
