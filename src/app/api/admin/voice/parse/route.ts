import { readJson, requestBodyError } from '@/lib/request-body';
import { getSession } from '@/lib/auth';
import { logbookSchema } from '@/lib/logbook-schema';
import { NextRequest, NextResponse } from 'next/server';

function fallbackNLPParser(transcript: string) {
  const t = transcript.trim();

  // Phone extraction
  const phoneMatch = t.match(/\b(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b|\b\d{10}\b/);
  const phone = phoneMatch ? phoneMatch[0] : null;

  // Email extraction
  const emailMatch = t.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const email = emailMatch ? emailMatch[0] : null;

  // Contact name extraction
  let contactName = 'Unknown Contact';
  const nameMatch = t.match(/(?:spoke to|met with|contact|with|mr\.|mrs\.|ms\.)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/i);
  if (nameMatch && nameMatch[1]) {
    contactName = nameMatch[1];
  }

  // Company / Place extraction
  let companyName = 'Unknown Company';
  const companyMatch = t.match(/(?:visited|at|for|from)\s+([A-Z0-9][A-Za-z0-9'&.\s]+?(?:Garage|Motors|Cafe|Store|Tech|Corp|Inc|Pvt|Ltd|Shop|Studio|Services|Agency|Clinic|Hospital|Bakery|Retail|Enterprise))/i) ||
                       t.match(/([A-Z0-9][A-Za-z0-9'&.]+\s+(?:Garage|Motors|Cafe|Store|Tech|Corp|Inc|Pvt|Ltd|Shop|Studio|Services))/i);
  if (companyMatch && companyMatch[1]) {
    companyName = companyMatch[1].trim();
  } else {
    // Fallback company heuristic
    const words = t.split(' ');
    if (words.length > 2) {
      companyName = `${words[0]} ${words[1]}`;
    }
  }

  // Business Type
  let businessType = 'General Business';
  const lowerT = t.toLowerCase();
  if (lowerT.includes('garage') || lowerT.includes('auto') || lowerT.includes('repair') || lowerT.includes('motor')) businessType = 'Garage / Auto Repair';
  else if (lowerT.includes('cafe') || lowerT.includes('restaurant') || lowerT.includes('food') || lowerT.includes('bakery')) businessType = 'Food & Hospitality';
  else if (lowerT.includes('retail') || lowerT.includes('shop') || lowerT.includes('store')) businessType = 'Retail Store';
  else if (lowerT.includes('health') || lowerT.includes('clinic') || lowerT.includes('doctor')) businessType = 'Healthcare';
  else if (lowerT.includes('property') || lowerT.includes('estate') || lowerT.includes('realty')) businessType = 'Real Estate';
  else if (lowerT.includes('e-commerce') || lowerT.includes('ecommerce') || lowerT.includes('online shop')) businessType = 'E-Commerce';
  else if (lowerT.includes('corporate') || lowerT.includes('software') || lowerT.includes('tech')) businessType = 'Technology & Corporate';

  // Project Interest
  let projectInterest = 'Consultation & Custom Software';
  if (lowerT.includes('erp') || lowerT.includes('inventory') || lowerT.includes('billing')) projectInterest = 'Enterprise ERP & Billing Suite';
  else if (lowerT.includes('game') || lowerT.includes('unity') || lowerT.includes('3d') || lowerT.includes('webgl')) projectInterest = '3D & WebGL Gaming';
  else if (lowerT.includes('ai') || lowerT.includes('automation') || lowerT.includes('bot')) projectInterest = 'AI & Process Automation';
  else if (lowerT.includes('web') || lowerT.includes('website') || lowerT.includes('fullstack')) projectInterest = 'Fullstack Web Application';
  else if (lowerT.includes('mobile') || lowerT.includes('app') || lowerT.includes('ios') || lowerT.includes('android')) projectInterest = 'Mobile Application';

  // Status
  let status = 'Follow-up';
  if (lowerT.includes('not interested') || lowerT.includes('rejected') || lowerT.includes('declined')) status = 'Not Interested';
  else if (lowerT.includes('closed') || lowerT.includes('signed') || lowerT.includes('deal')) status = 'Closed';
  else if (lowerT.includes('interested') || lowerT.includes('keen') || lowerT.includes('eager')) status = 'Interested';
  else if (lowerT.includes('follow up') || lowerT.includes('next week') || lowerT.includes('call back')) status = 'Follow-up';

  return {
    companyName,
    contactName,
    phone,
    email,
    businessType,
    projectInterest,
    status,
    notes: t,
  };
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== 'admin') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const body = await readJson(req);
    const transcript = body && typeof body === 'object' && 'transcript' in body ? body.transcript : undefined;

    if (!transcript || typeof transcript !== 'string' || transcript.length > 10000) {
      return NextResponse.json({ error: 'Transcript string is required' }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    // Models to try in priority sequence
    const modelsToTry = [
      'gemini-2.0-flash',
      'gemini-1.5-flash',
      'gemini-1.5-pro',
    ];

    const prompt = `You are an intelligent CRM data extraction assistant for an agency (Kestro Studios).
Given the following spoken transcript of a sales/client visit or conversation summary, extract structured lead details.

TRANSCRIPT:
"${transcript}"

EXTRACT THE FOLLOWING FIELDS:
1. companyName: The name of the business/shop/company visited (or "Unknown Company" if not specified).
2. contactName: The person's name spoken with (or "Unknown Contact" if not specified).
3. phone: Phone number mentioned (or null if none).
4. email: Email address mentioned (or null if none).
5. businessType: E.g., Garage, Cafe, Retail, Corporate, Healthcare, Real Estate, E-Commerce, Other.
6. projectInterest: The requested service/product (e.g., ERP, Game, Web Development, Mobile App, AI & Automation, Other).
7. status: One of ["Interested", "Not Interested", "Follow-up", "Closed"]. If follow-up or next week is mentioned, set "Follow-up".
8. notes: A clean summary of any additional context or action items.

CRITICAL: Return ONLY a raw JSON object with no markdown codeblocks or extra text.
JSON Structure:
{
  "companyName": "string",
  "contactName": "string",
  "phone": "string or null",
  "email": "string or null",
  "businessType": "string",
  "projectInterest": "string",
  "status": "string",
  "notes": "string"
}`;

    if (apiKey) {
      for (const modelName of modelsToTry) {
        try {
          const geminiRes = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
              signal: AbortSignal.timeout(8000),
              body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: {
                  temperature: 0.1,
                  responseMimeType: 'application/json',
                },
              }),
            }
          );

          if (geminiRes.ok) {
            const data = await geminiRes.json();
            const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
            if (rawText) {
              const cleanJson = rawText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
              const parsed = logbookSchema.parse(JSON.parse(cleanJson));
              return NextResponse.json({ success: true, data: parsed, engine: modelName });
            }
          } else {
            console.warn(`[Gemini API ${modelName}] returned status ${geminiRes.status}: ${geminiRes.statusText}`);
          }
        } catch {
          console.warn('[voice/parse] Model request or response validation failed');
        }
      }
    }

    // Fallback if API key is rate limited (429) or unreachable
    console.warn('[voice/parse] Gemini API rate limited or unreachable. Using Smart Rule-Based NLP Parser Fallback.');
    const fallbackParsed = fallbackNLPParser(transcript);
    return NextResponse.json({ success: true, data: fallbackParsed, engine: 'Smart-NLP-Engine', fallback: true });
  } catch (err) {
    const badRequest = requestBodyError(err);
    if (badRequest) return badRequest;
    console.error('[voice/parse] Transcript processing failed');
    return NextResponse.json({ error: 'Unable to parse transcript' }, { status: 400 });
  }
}
