import type {
  SadeeqPlannerResponse,
  ScanAnalysisResult,
  TravelerRole,
} from '../types';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
]);
const MAX_IMAGE_BASE64_BYTES = 8 * 1024 * 1024;

export async function scanProductWithGemini(
  imageBase64: string,
  mimeType: string
): Promise<ScanAnalysisResult> {
  if (!imageBase64 || !mimeType) {
    throw new Error('Missing image data or MIME type.');
  }
  if (!ALLOWED_MIME_TYPES.has(mimeType)) {
    throw new Error('Unsupported image format. Use JPEG, PNG, or WebP.');
  }

  const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z+]+;base64,/, '').trim();
  if (!cleanBase64 || cleanBase64.length > MAX_IMAGE_BASE64_BYTES) {
    throw new Error('Image is empty or exceeds the 8 MB limit.');
  }

  const response = await fetch('/api/scan-product', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      imageBase64: cleanBase64,
      mimeType,
    }),
  });

  const payload = (await response.json().catch(() => ({}))) as {
    result?: ScanAnalysisResult;
    error?: string;
  };

  if (response.status === 429) {
    throw new Error(payload.error || 'Busy right now, try the demo sample');
  }

  if (!response.ok || !payload.result) {
    throw new Error(payload.error || 'Unable to analyze item right now. Try the demo sample.');
  }

  return payload.result;
}

export async function generateSadeeqPlanWithGemini(input: {
  budgetOmr: number;
  days: number;
  startingCity: string;
  destination?: string;
  hasFourByFour: boolean;
  vehicleOwnership: 'personal' | 'rental';
  rentalCostOmr: number;
  mood: string;
  travelerRole?: TravelerRole;
  message?: string;
  history?: { role: string; text: string }[];
  pastRatingsSummary?: string;
}): Promise<SadeeqPlannerResponse> {
  const response = await fetch('/api/sadeeq-planner', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(input),
  });

  const payload = (await response.json().catch(() => ({}))) as {
    plan?: SadeeqPlannerResponse;
    error?: string;
  };

  if (response.status === 429) {
    throw new Error(payload.error || 'Busy right now, please try again shortly.');
  }

  if (!response.ok || !payload.plan) {
    throw new Error(payload.error || 'Unable to build trip plan right now. Please try again.');
  }

  return payload.plan;
}

export async function askSadeeqtiWithGemini(input: {
  message: string;
  lang: 'en' | 'ar';
  destination?: string;
  history?: { role: string; text: string }[];
}): Promise<{ reply: string }> {
  const response = await fetch('/api/sadeeqti-chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(input),
  });

  const payload = (await response.json().catch(() => ({}))) as {
    reply?: string;
    error?: string;
  };

  if (response.status === 429) {
    throw new Error(payload.error || 'Busy right now, please try again shortly.');
  }

  if (!response.ok || !payload.reply) {
    throw new Error(
      payload.error ||
        (input.lang === 'ar'
          ? 'لستُ متأكدة، يُرجى التأكد من الأهالي أو الجهات الرسمية.'
          : "I'm not sure, please check with locals or official sources.")
    );
  }

  return { reply: payload.reply };
}
