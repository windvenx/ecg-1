import { useState } from "react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface StepFourProps {
  userId: string;
  ecgFile: File;
  patientData: any;
  onAnalysisComplete: (result: any) => void;
}

const StepFour = ({
  userId,
  ecgFile,
  patientData,
  onAnalysisComplete,
}: StepFourProps) => {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async () => {
    setLoading(true);
    try {
      // 1. Create patient record
      const { data: patient, error: patientError } = await supabase
        .from("patients")
        .insert({
          user_id: userId,
          age: Number.parseInt(patientData.age || "0", 10),
          gender: patientData.gender || "unknown",
          height_cm: Number.parseInt(patientData.height || "0", 10),
          weight_kg: Number.parseInt(patientData.weight || "0", 10),
          current_complaints: patientData.complaints || [],
          complaints_details: patientData.complaintsDetails || "",
          medical_history: patientData.medicalHistory || "",
          risk_factors: patientData.riskFactors || [],
        })
        .select()
        .single();

      if (patientError) throw patientError;

      // 2. Upload ECG file
      const fileExt = ecgFile.name.split(".").pop();
      const fileName = `${userId}/${Date.now()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage
        .from("ecg-files")
        .upload(fileName, ecgFile);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from("ecg-files")
        .getPublicUrl(fileName);

      // 3. Call your Custom Python AI API (Hugging Face / Render)
      const formData = new FormData();
      formData.append("file", ecgFile);

      // ЗАМЕНИ ЭТОТ URL НА СВОЙ ПОСЛЕ ДЕПЛОЯ
      const API_URL = "https://myxamyxamyxa-ecg-ai.hf.space/predict";
      
      const aiResponse = await fetch(API_URL, {
        method: "POST",
        body: formData,
      });

      if (!aiResponse.ok) throw new Error("Ошибка связи с сервером ИИ. Проверьте деплой Python API.");
      const analysisResult = await aiResponse.json();

      // 4. Save to Unified History (ecg_history)
      const { error: historyError } = await supabase
        .from("ecg_history")
        .insert({
          user_id: userId,
          date: new Date().toISOString(),
          image_url: publicUrl,
          results: {
            heart_rate: analysisResult.heart_rate,
            rhythm: analysisResult.rhythm,
            diagnosis: analysisResult.diagnosis,
            urgency: analysisResult.urgency,
            main_findings: analysisResult.main_findings,
            probabilities: analysisResult.probabilities,
            source: "web"
          }
        });

      if (historyError) throw historyError;

      // 5. Also save to original tables for compatibility
      await supabase.from("ecg_scans").insert({
        user_id: userId,
        patient_id: patient.id,
        file_name: ecgFile.name,
        file_type: ecgFile.type,
        file_url: publicUrl,
        analysis_status: "completed",
        final_analysis: analysisResult,
        gemini_result: analysisResult
      });

      toast({
        title: "Анализ завершён",
        description: "Результаты сохранены в вашу единую историю",
      });

      onAnalysisComplete({
        reportText: `Анализ вашей ЭКГ показал: ${analysisResult.diagnosis}. ${analysisResult.rhythm}.`,
        riskLevel: analysisResult.urgency,
        recommendations: "Рекомендуется консультация специалиста для подтверждения диагноза.",
        ecgAnalysis: analysisResult,
      });
    } catch (error: any) {
      console.error("Analysis error:", error);
      toast({
        title: "Ошибка анализа",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="rounded-2xl border border-[#E2E8F0] shadow-sm">
      <CardContent className="space-y-6 p-8">
        <div className="text-center">
          <p className="text-sm text-[#475569]">
            Снимок загружен. Нажмите кнопку ниже, чтобы запустить анализ ЭКГ.
          </p>
        </div>
        <div className="flex justify-center">
          <Button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full rounded-lg bg-[#2563EB] text-white hover:bg-[#1D4ED8] sm:w-auto"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Анализ...
              </>
            ) : (
              <>
                <CheckCircle2 className="mr-2 h-4 w-4" />
                Начать анализ
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default StepFour;
