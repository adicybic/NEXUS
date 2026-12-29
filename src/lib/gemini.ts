const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;
const GROQ_BASE_URL = "https://api.groq.com/openai/v1/chat/completions";
const VISION_MODEL = "meta-llama/llama-4-scout-17b-16e-instruct";
const TEXT_MODEL = "llama-3.3-70b-versatile";

// Rate limiter — max 3 requests per minute
const requestTimestamps: number[] = [];
const RATE_LIMIT = 3;
const RATE_WINDOW_MS = 60_000;

function checkRateLimit() {
  const now = Date.now();
  while (requestTimestamps.length && requestTimestamps[0] < now - RATE_WINDOW_MS) {
    requestTimestamps.shift();
  }
  if (requestTimestamps.length >= RATE_LIMIT) {
    const waitSec = Math.ceil((RATE_WINDOW_MS - (now - requestTimestamps[0])) / 1000);
    throw new Error(`Rate limit reached. Please wait ${waitSec} seconds before scanning again.`);
  }
  requestTimestamps.push(now);
}

// Convert File to base64 data URL
async function fileToBase64DataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Text-only Groq call
export async function askGroq(prompt: string): Promise<string> {
  checkRateLimit();
  const res = await fetch(GROQ_BASE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: TEXT_MODEL,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.1,
    }),
  });
  if (!res.ok) {
    if (res.status === 429) throw new Error("Rate limit exceeded. Please wait a minute and try again.");
    const err = await res.text();
    throw new Error(`Groq API error ${res.status}: ${err}`);
  }
  const data = await res.json();
  return data.choices?.[0]?.message?.content ?? "";
}

// Vision call with image
async function callGroqVision(prompt: string, file: File): Promise<string> {
  checkRateLimit();
  const dataUrl = await fileToBase64DataUrl(file);
  const res = await fetch(GROQ_BASE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: VISION_MODEL,
      messages: [{
        role: "user",
        content: [
          { type: "text", text: prompt },
          { type: "image_url", image_url: { url: dataUrl } },
        ],
      }],
      temperature: 0.1,
    }),
  });
  if (!res.ok) {
    if (res.status === 429) throw new Error("Rate limit exceeded. Please wait a minute and try again.");
    const err = await res.text();
    throw new Error(`Groq API error ${res.status}: ${err}`);
  }
  const data = await res.json();
  return data.choices?.[0]?.message?.content ?? "{}";
}

export interface ScanResult {
  isReal: boolean;
  isAiGenerated: boolean;
  confidence: "high" | "medium" | "low";
  extractedName?: string;
  extractedId?: string;
  reason: string;
}

function parseJson(text: string): ScanResult {
  try {
    const json = text.match(/\{[\s\S]*\}/)?.[0] ?? "{}";
    return JSON.parse(json);
  } catch {
    return { isReal: false, isAiGenerated: true, confidence: "low", reason: "Could not parse response" };
  }
}

export async function scanAadhaar(file: File): Promise<ScanResult> {
  const text = await callGroqVision(
    `You are an Aadhaar card verification expert. Analyze this image and check:
1. Is this a real Aadhaar card or AI-generated/fake/edited?
2. Does it have proper UIDAI formatting, correct fonts, QR code?
3. Extract the name and Aadhaar number if visible.
Respond ONLY in this exact JSON format (no extra text):
{"isReal": true, "isAiGenerated": false, "confidence": "high", "extractedName": "name or null", "extractedId": "number or null", "reason": "brief explanation"}`,
    file
  );
  return parseJson(text);
}

export async function scanPan(file: File): Promise<ScanResult> {
  const text = await callGroqVision(
    `You are a PAN card verification expert. Analyze this image and check:
1. Is this a real Indian PAN card or AI-generated/fake/edited?
2. Does it have proper Income Tax Department formatting and fonts?
3. Extract the name and PAN number (format: ABCDE1234F) if visible.
Respond ONLY in this exact JSON format (no extra text):
{"isReal": true, "isAiGenerated": false, "confidence": "high", "extractedName": "name or null", "extractedId": "PAN number or null", "reason": "brief explanation"}`,
    file
  );
  return parseJson(text);
}

export async function scanSelfie(file: File): Promise<ScanResult> {
  const text = await callGroqVision(
    `You are a KYC face verification expert. Analyze this selfie and check:
1. Is this a real human face photo or AI-generated/deepfake/printed photo?
2. Is the face clearly visible and well-lit?
3. Is it a live selfie (not a photo of a photo or screen)?
Respond ONLY in this exact JSON format (no extra text):
{"isReal": true, "isAiGenerated": false, "confidence": "high", "reason": "brief explanation"}`,
    file
  );
  return parseJson(text);
}

export async function scanAccidentPhoto(file: File): Promise<ScanResult> {
  const text = await callGroqVision(
    `You are a strict motor insurance fraud detection expert. Analyze this image carefully:

CRITICAL REQUIREMENTS:
1. The image MUST show a damaged vehicle (car, bike, truck, etc.)
2. The damage must be clearly visible (dents, scratches, broken parts, collision damage)
3. If there is NO vehicle OR NO visible damage, respond with isReal: false
4. Check if the image is AI-generated, digitally manipulated, or fake
5. Verify lighting, shadows, and metadata consistency

If the image shows:
- No vehicle at all → isReal: false, reason: "No vehicle visible in image"
- Vehicle with no damage → isReal: false, reason: "No damage visible on vehicle"
- Random objects/scenery → isReal: false, reason: "Image does not contain damaged vehicle"
- Clear vehicle damage → isReal: true

Respond ONLY in this exact JSON format (no extra text):
{"isReal": false, "isAiGenerated": false, "confidence": "high", "reason": "specific reason here"}`,
    file
  );
  const result = parseJson(text);
  
  // Strict validation: reject if no damage explicitly confirmed
  const reasonLower = result.reason.toLowerCase();
  const hasDamageKeywords = reasonLower.includes('damage') || reasonLower.includes('dent') || 
                           reasonLower.includes('scratch') || reasonLower.includes('collision') ||
                           reasonLower.includes('broken') || reasonLower.includes('accident');
  const hasNegativeKeywords = reasonLower.includes('no damage') || reasonLower.includes('no vehicle') ||
                             reasonLower.includes('not visible') || reasonLower.includes('does not contain') ||
                             reasonLower.includes('no clear') || reasonLower.includes('cannot see');
  
  // If AI says it's not real OR no damage keywords found OR negative keywords present
  if (!result.isReal || hasNegativeKeywords || (!hasDamageKeywords && result.confidence !== 'high')) {
    return { 
      isReal: false, 
      isAiGenerated: false, 
      confidence: result.confidence,
      reason: '⚠️ No vehicle damage detected. Please upload a photo showing actual accident damage.' 
    };
  }
  
  return result;
}

export async function scanDrivingLicence(file: File): Promise<ScanResult> {
  const text = await callGroqVision(
    `You are a Driving Licence verification expert. Analyze this image and check:
1. Is this a real Indian Driving Licence or AI-generated/fake/edited?
2. Does it have proper RTO formatting, holograms, and official design?
3. Extract the name and DL number if visible.
Respond ONLY in this exact JSON format (no extra text):
{"isReal": true, "isAiGenerated": false, "confidence": "high", "extractedName": "name or null", "extractedId": "DL number or null", "reason": "brief explanation"}`,
    file
  );
  return parseJson(text);
}

export async function scanRC(file: File): Promise<ScanResult> {
  const text = await callGroqVision(
    `You are a Vehicle Registration Certificate (RC) verification expert. Analyze this image and check:
1. Is this a real Indian RC/Registration Certificate or AI-generated/fake/edited?
2. Does it have proper RTO formatting, watermarks, and official design?
3. Extract the vehicle registration number if visible.
Respond ONLY in this exact JSON format (no extra text):
{"isReal": true, "isAiGenerated": false, "confidence": "high", "extractedId": "registration number or null", "reason": "brief explanation"}`,
    file
  );
  return parseJson(text);
}

export async function scanFIR(file: File): Promise<ScanResult> {
  const text = await callGroqVision(
    `You are a police FIR document verification expert. Analyze this image and check:
1. Is this a real FIR/Police Report or AI-generated/fake/edited?
2. Does it have proper police station stamps, signatures, and official formatting?
3. Does it look like an authentic government document?
Respond ONLY in this exact JSON format (no extra text):
{"isReal": true, "isAiGenerated": false, "confidence": "high", "reason": "brief explanation"}`,
    file
  );
  return parseJson(text);
}

// Keep backward compat alias
export const askGemini = askGroq;
export type GeminiScanResult = ScanResult;
