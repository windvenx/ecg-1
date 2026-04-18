import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { encode } from "https://deno.land/std@0.168.0/encoding/base64.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { ecgScanId, fileUrl, fileType } = await req.json();
    console.log(`Analyzing scan ${ecgScanId} using Gemini 2.0 Flash...`);

    if (!GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY not found in secrets");
    }

    // 1. Download image
    const imageResp = await fetch(fileUrl);
    if (!imageResp.ok) throw new Error("Failed to download image");
    const arrayBuffer = await imageResp.arrayBuffer();
    const base64Data = encode(new Uint8Array(arrayBuffer));

    // 2. Call Gemini 2.5 Flash (Модель с подтвержденной квотой)
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;
    
    const prompt = `Ты — кардиолог. Проанализируй это ЭКГ. Верни ТОЛЬКО JSON:
{
  "heart_rate": "число уд/мин",
  "rhythm": "ритм",
  "main_findings": ["находка 1"],
  "diagnosis": "диагноз",
  "urgency": "норма / требует внимания / срочная помощь"
}`;

    const geminiResp = await fetch(geminiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [
            { text: prompt },
            { inline_data: { mime_type: fileType || "image/jpeg", data: base64Data } }
          ]
        }]
      })
    });

    const result = await geminiResp.json();
    if (result.error) throw new Error(result.error.message);
    
    let textResponse = result.candidates[0].content.parts[0].text;
    // Очистка от возможных markdown-оберток ```json ... ```
    textResponse = textResponse.replace(/```json/g, "").replace(/```/g, "").trim();
    const analysis = JSON.parse(textResponse);

    // 3. Update DB
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    await fetch(`${supabaseUrl}/rest/v1/ecg_scans?id=eq.${ecgScanId}`, {
      method: 'PATCH',
      headers: {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        analysis_status: 'completed',
        gemini_result: analysis,
        final_analysis: analysis
      }),
    });

    return new Response(JSON.stringify(analysis), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (err) {
    console.error("Error:", err.message);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});
