import type { SadeeqPlannerResponse, TravelerRole } from '../types';

const AI_FETCH_TIMEOUT_MS = 25_000;

async function fetchJsonWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMessage: string
): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), AI_FETCH_TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error(timeoutMessage);
    }
    throw new Error(timeoutMessage);
  } finally {
    window.clearTimeout(timer);
  }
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
  const response = await fetchJsonWithTimeout(
    '/api/sadeeq-planner',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(input),
    },
    'Slow connection while building trip plan. Try Jebel Akhdar and Al Ayn offline pack or retry.'
  );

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
  const timeoutMsg =
    input.lang === 'ar'
      ? 'الاتصال بطيء أو غير متاح. القصص ونصائح السلامة متاحة دون إنترنت.'
      : 'Connection slow or unavailable. Stories and safety tips stay available offline.';

  const response = await fetchJsonWithTimeout(
    '/api/sadeeqti-chat',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: input.message,
        lang: input.lang,
        destination: input.destination,
        history: input.history,
      }),
    },
    timeoutMsg
  );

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
