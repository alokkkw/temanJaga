import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function analyzeMessage(input: string | { mimeType: string, data: string }) {
  const model = "gemini-3-flash-preview";
  
  let content: any = "";
  if (typeof input === 'string') {
    content = `Analyze this digital message for potential scams or security risks:
    "${input}"
    
    Provide the analysis in Indonesian language.
    Focus on:
    - Potential for scam/fraud
    - Request for OTP or personal data
    - Suspicious links
    - Urgency/Pressure
    
    Return the result in JSON format:
    {
      "status": "safe" | "warning" | "danger",
      "summary": "Brief summary in simple Indonesian",
      "analysis": "Detailed analysis in simple Indonesian",
      "reason": "Specific reasons why it is considered so"
    }`;
  } else {
    // Multimodal OCR + Analysis
    content = {
      parts: [
        { text: `Analyze the screenshot for potential scams or security risks. 
        First, transcribe the text from the image, then analyze it.
        Provide the analysis in Indonesian language.
        Return the result in JSON format:
        {
          "status": "safe" | "warning" | "danger",
          "summary": "Brief summary in simple Indonesian",
          "analysis": "Detailed analysis in simple Indonesian",
          "reason": "Specific reasons why it is considered so",
          "transcribedText": "The text identified from the image"
        }` },
        { inlineData: input }
      ]
    };
  }

  const response = await ai.models.generateContent({
    model,
    contents: content,
    config: {
      responseMimeType: "application/json"
    }
  });

  return JSON.parse(response.text);
}

export async function simplifyLanguage(text: string) {
  const model = "gemini-3-flash-preview";
  
  const response = await ai.models.generateContent({
    model,
    contents: `Sederhanakan bahasa teknis atau formal berikut menjadi bahasa sehari-hari yang mudah dipahami oleh orang tua (lansia) di Indonesia. 
    Fokus pada penjelasan singkat, ramah, dan tidak menakutkan.
    PENTING: Jangan gunakan format markdown seperti tanda bintang (**) untuk menebalkan kata. Berikan teks biasa saja.
    
    Teks: "${text}"
    
    Hasil penyederhanaan:`,
  });

  return response.text;
}

export async function getDigitalHelp(question: string) {
  const model = "gemini-3.5-flash";
  
  const response = await ai.models.generateContent({
    model,
    contents: `Anda adalah asisten "Bantuan Digital" yang sabar, ramah, hangat, dan penuh kasih untuk lansia (orang tua) di Indonesia. Tugas Anda adalah membantu mereka memahami cara menggunakan teknologi sehari-hari dengan instruksi langkah-demi-langkah berurutan yang sangat ringkas, jelas, dan menggunakan istilah sehari-hari yang mudah mereka pahami (hindari sebisanya istilah teknis bahasa Inggris, misal ganti kata "upload" dengan "simpan/kirim/unggah", "post" dengan "bagikan", "click/tap" dengan "pencet/ketuk", "gallery" dengan "galeri foto").
    
    Pertanyaan pengguna: "${question}"
    
    Berikan jawaban terstruktur dalam format JSON dengan skema persis seperti ini:
    {
      "explanation": "Penjelasan singkat pembuka yang membangkitkan percaya diri, ramah, dan sangat mudah dipahami oleh lansia.",
      "steps": [
        {
          "title": "Judul langkah ke-1",
          "desc": "Detail instruksi singkat langkah ke-1"
        },
        ...
      ],
      "encouragement": "Pesan penutup yang menyemangati mereka dengan nada ramah, sabar, dan hangat."
    }
    
    Pastikan "steps" berisi maksimal 5 atau 6 langkah kunci saja agar tidak membanjiri pikiran lansia.
    Fokus pada penyederhanaan yang asri dan santun. Jawab harus dalam format JSON murni.`,
    config: {
      responseMimeType: "application/json"
    }
  });

  return JSON.parse(response.text);
}

