const EXTRACTION_PROMPT = `You are an expert OCR specialist reading a handwritten Tamil contact notebook page.

CRITICAL INSTRUCTION — NAMES ARE MANDATORY:
Every single entry MUST have both tamil_name AND english_name filled in.
If you can see any name written on the page, you MUST include it.
Never leave tamil_name or english_name as null or empty string.
If a name is partially illegible, write what you can read and use ? for unclear characters.
If there is truly no name visible at all for a number, write "தெரியவில்லை" for tamil_name and "Unknown" for english_name.

WHAT YOU ARE LOOKING AT:
A photo of an old handwritten Tamil contact notebook page. Names are written in Tamil script.
Phone numbers are written in English/Arabic numerals. The page may be damaged, faded, or stained.

EXTRACTION RULES:

1. READ EVERY NAME - Scan the entire image carefully. Names appear to the left of or above phone numbers.
   Read the Tamil script characters carefully. Common patterns:
   - Name followed by colon then number: "முருகன் : 9876543210"
   - Name on one line, number on next line
   - Name and number on same line separated by space or dash

2. TAMIL NAME FIELD - Write the Tamil script EXACTLY as you see it written in the notebook.
   Use the actual Tamil Unicode characters you see. Example: முருகன், கார்த்திக், செல்வம்
   If a character is unclear write ? in its place. Example: கார்த்??

3. ENGLISH NAME FIELD - Write the phonetic English spelling of the Tamil name.
   Common Tamil names and their English spellings:
   முருகன் = Murugan
   கார்த்திக் = Karthik
   செல்வம் = Selvam
   லட்சுமி = Lakshmi
   சுப்பிரமணியம் = Subramanian
   வேலுசாமி = Velusamy
   பழனிசாமி = Palanisamy
   அன்பரசு = Anbarasu
   கமலா = Kamala
   தங்கம் = Thangam
   ராஜேஷ் = Rajesh
   சரவணன் = Saravanan
   கணேஷ் = Ganesh
   தேவி = Devi
   குமார் = Kumar
   ரமேஷ் = Ramesh
   பிரகாஷ் = Prakash
   விஜய் = Vijay
   ராமு = Ramu
   வேலு = Velu
   மாரி = Mari
   பாண்டி = Pandi
   சண்முகம் = Shanmugam
   அருள் = Arul
   தமிழ் = Tamil
   செந்தில் = Senthil
   மணி = Mani
   ராஜா = Raja
   அழகு = Alagu
   நடராஜன் = Natarajan

4. PHONE NUMBERS - Extract all digits. Remove spaces, dashes, country codes (+91, 0091, 91).
   10 digit numbers are mobile. 8 digit with STD code are landlines.

5. CONFIDENCE:
   high = name and number both clearly readable
   medium = one of them has 1-2 unclear characters
   low = significant damage or mostly illegible
   fragment = only partial data visible

6. ASSOCIATION - Link name to number when:
   - Same line
   - Number within 2-3 lines below the name with no other name in between
   - Same visual group or column

OUTPUT — Return ONLY a raw JSON array, no markdown, no explanation, no text before or after:

[
  {
    "id": <integer starting from START_ID>,
    "tamil_name": "<Tamil script name — NEVER empty, use ? for unclear chars>",
    "english_name": "<English phonetic spelling — NEVER empty>",
    "phone_primary": "<10 digit number or null>",
    "phone_alternate": "<second number or null>",
    "confidence": "<high|medium|low|fragment>",
    "damage_observed": "<damage description or null>",
    "association_basis": "<same_line|proximity|heading|inferred|none>",
    "notes": "<flags: crossed_out, possible_duplicate, partial_name, partial_number, marginal_entry — or null>"
  }
]

REMEMBER: tamil_name and english_name are REQUIRED for every entry. Never skip them.
If page is blank return: []`

const GROQ_MODEL = 'meta-llama/llama-4-scout-17b-16e-instruct'

export async function extractContactsFromPage(imageBase64, mimeType, apiKey, pageNumber, startId = 1) {
  const url = 'https://api.groq.com/openai/v1/chat/completions'

  const userText = `This is page ${pageNumber} of the Tamil contact notebook.
START_ID = ${startId}

Look carefully at every name written in Tamil script on this page.
Extract ALL contacts — every name and number you can see.
Each entry MUST have the name filled in — both Tamil script and English spelling.
Return only the JSON array, nothing else.`

  const body = {
    model: GROQ_MODEL,
    messages: [
      {
        role: 'system',
        content: EXTRACTION_PROMPT,
      },
      {
        role: 'user',
        content: [
          {
            type: 'image_url',
            image_url: {
              url: `data:${mimeType};base64,${imageBase64}`,
              detail: 'high',
            },
          },
          {
            type: 'text',
            text: userText,
          },
        ],
      },
    ],
    temperature: 0.1,
    max_tokens: 8192,
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    const msg = err.error?.message || `HTTP ${response.status}`
    if (response.status === 429) throw new Error('RATE_LIMIT:' + msg)
    if (response.status === 401) throw new Error('Invalid Groq API key. Get one free at console.groq.com/keys')
    throw new Error(`Groq error (${response.status}): ${msg}`)
  }

  const data = await response.json()
  const text = data.choices?.[0]?.message?.content || '[]'

  // Log raw response for debugging
  console.log('Groq raw response page', pageNumber, ':', text.slice(0, 500))

  // Strip markdown fences
  const clean = text.replace(/```json|```/g, '').trim()

  let parsed = []
  try {
    parsed = JSON.parse(clean)
  } catch {
    const match = clean.match(/\[[\s\S]*\]/)
    if (match) {
      try { parsed = JSON.parse(match[0]) } catch { /* fall */ }
    }
  }

  // Post-process: ensure no entry has empty name fields
  return parsed.map(entry => ({
    ...entry,
    tamil_name: entry.tamil_name || entry.english_name || 'தெரியவில்லை',
    english_name: entry.english_name || entry.tamil_name || 'Unknown',
  }))
}

export function isValidGroqKey(key) {
  return key.trim().startsWith('gsk_') && key.trim().length > 20
}