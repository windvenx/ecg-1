import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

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
    const { ecgScanId, patientId, userId, ecgAnalysis, patientData } = await req.json();

    if (!GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY is not configured");
    }

    console.log("Generating report using Gemini 2.5 Flash...");

    const prompt = `Ты — русскоязычный кардиолог. Напиши медицинское заключение.
Данные: ${JSON.stringify(patientData)}
ЭКГ: ${JSON.stringify(ecgAnalysis)}
Верни ТОЛЬКО JSON: {"reportText": "заключение", "riskLevel": "низкий/средний/высокий", "recommendations": "список"}`;

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;
    const geminiResp = await fetch(geminiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }]
      })
    });

    const result = await geminiResp.json();
    if (result.error) throw new Error(result.error.message);
    
    let textResponse = result.candidates[0].content.parts[0].text;
    // Очистка от возможных markdown-оберток
    textResponse = textResponse.replace(/```json/g, "").replace(/```/g, "").trim();
    const report = JSON.parse(textResponse);

    // Save to medical_reports table
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    await fetch(`${supabaseUrl}/rest/v1/medical_reports`, {
      method: 'POST',
      headers: {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        user_id: userId,
        patient_id: patientId,
        ecg_scan_id: ecgScanId,
        report_text: report.reportText,
        risk_level: report.riskLevel,
        recommendations: report.recommendations
      }),
    });

    return new Response(JSON.stringify(report), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (err) {
    console.error("Report Error:", err.message);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});
