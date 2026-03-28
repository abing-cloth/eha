import { buildFullReport } from './routes/external.js';

const AI_CC_URL = process.env.AI_CC_URL;
const AI_CC_API_KEY = process.env.AI_CC_API_KEY;
const PUSH_INTERVAL_MS = Number(process.env.AI_CC_PUSH_INTERVAL_MS) || 5 * 60 * 1000; // default 5 min

let pushTimer = null;

async function pushToAICC() {
  if (!AI_CC_URL || !AI_CC_API_KEY) return;

  try {
    const report = await buildFullReport();

    const response = await fetch(`${AI_CC_URL}/api/ingest`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': AI_CC_API_KEY,
        'X-Source': 'navexa-wms',
      },
      body: JSON.stringify({
        event: 'sync',
        source: 'navexa-wms',
        type: 'full-report',
        data: report,
      }),
      signal: AbortSignal.timeout(30000),
    });

    if (response.ok) {
      console.log(`[AI CC] Push OK (${response.status})`);
    } else {
      const body = await response.text().catch(() => '');
      console.error(`[AI CC] Push failed: ${response.status} ${body}`);
    }
  } catch (error) {
    console.error(`[AI CC] Push error: ${error.message}`);
  }
}

export function startAICCPush() {
  if (!AI_CC_URL || !AI_CC_API_KEY) {
    console.log('[AI CC] Push disabled (AI_CC_URL or AI_CC_API_KEY not set)');
    return;
  }

  console.log(`[AI CC] Push enabled -> ${AI_CC_URL} every ${PUSH_INTERVAL_MS / 1000}s`);

  // Push immediately on startup
  pushToAICC();

  // Then push on interval
  pushTimer = setInterval(pushToAICC, PUSH_INTERVAL_MS);
}

export function stopAICCPush() {
  if (pushTimer) {
    clearInterval(pushTimer);
    pushTimer = null;
  }
}
