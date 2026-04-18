import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { FileDown, RefreshCw, Activity, ChevronDown, ChevronUp, AlertTriangle } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface AnalysisResultsProps {
  result: any;
  onNewAnalysis: () => void;
}

const AnalysisResults = ({ result, onNewAnalysis }: AnalysisResultsProps) => {
  const [conclusionOpen, setConclusionOpen] = useState(false);
  
  // Поддержка обоих стилей именования (camelCase и snake_case)
  const urgencyLevel = result.ecgAnalysis?.urgency || result.riskLevel || result.risk_level || "норма";
  const reportText = result.reportText || result.report_text;
  const recommendations = result.recommendations;

  const getRiskLevelColor = (level: string) => {
    switch (level?.toLowerCase()) {
      case "норма":
      case "низкий":
        return "bg-success text-success-foreground";
      case "требует внимания":
      case "средний":
        return "bg-warning text-warning-foreground";
      case "срочная помощь":
      case "высокий":
        return "bg-destructive text-destructive-foreground";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getDiagnosisCardStyle = (level: string) => {
    const l = level?.toLowerCase();
    if (l === "срочная помощь" || l === "высокий") {
      return "bg-destructive/10 border-destructive/50 border-2";
    }
    if (l === "требует внимания" || l === "средний") {
      return "bg-warning/10 border-warning/50 border-2";
    }
    return "bg-primary/10 border-primary/30 border";
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Card className="rounded-2xl border border-[#E2E8F0] shadow-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-[#2563EB]" />
              Результаты анализа ЭКГ
            </CardTitle>
            <Badge className={getRiskLevelColor(urgencyLevel)}>
              {urgencyLevel}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Диагноз - выделенный блок */}
          {result.ecgAnalysis?.diagnosis && (
            <div className={`rounded-2xl p-6 ${getDiagnosisCardStyle(urgencyLevel)}`}>
              <div className="flex items-start gap-3">
                {(urgencyLevel?.toLowerCase() === "срочная помощь" || urgencyLevel?.toLowerCase() === "высокий") && (
                  <AlertTriangle className="h-6 w-6 text-destructive flex-shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Диагноз</p>
                  <p className="text-2xl font-bold leading-tight text-[#0F172A]">
                    {result.ecgAnalysis.diagnosis}
                  </p>
                </div>
              </div>
            </div>
          )}

          {result.ecgAnalysis && (
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Данные ЭКГ</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {result.ecgAnalysis.heart_rate && (
                  <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
                    <p className="text-sm text-[#475569]">ЧСС</p>
                    <p className="mt-1 text-2xl font-semibold text-[#0F172A]">
                      {result.ecgAnalysis.heart_rate}
                    </p>
                  </div>
                )}
                {result.ecgAnalysis.rhythm && (
                  <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
                    <p className="text-sm text-[#475569]">Ритм</p>
                    <p className="mt-1 text-2xl font-semibold text-[#0F172A]">
                      {result.ecgAnalysis.rhythm}
                    </p>
                  </div>
                )}
              </div>
              {result.ecgAnalysis.main_findings && result.ecgAnalysis.main_findings.length > 0 && (
                <div>
                  <p className="font-medium mb-2">Основные находки:</p>
                  <ul className="list-disc list-inside space-y-1">
                    {result.ecgAnalysis.main_findings.map((finding: string, i: number) => (
                      <li key={i} className="text-sm">
                        {finding}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {result.ecgAnalysis.probabilities ? (
                <div className="space-y-3">
                  <p className="font-medium">Вероятности</p>
                  <div className="grid gap-3 md:grid-cols-2">
                    {Object.entries(result.ecgAnalysis.probabilities).map(([key, value]) => {
                      const v = typeof value === "number" ? value : Number(value);
                      const pct = Number.isFinite(v) ? Math.round(v * 100) : 0;
                      const isPositive = pct >= 50;
                      return (
                        <div
                          key={key}
                          className="rounded-2xl border border-[#E2E8F0] bg-white p-4"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-[#0F172A]">{key}</p>
                              <p className="text-xs text-[#475569]">{pct}%</p>
                            </div>
                            <Badge className={isPositive ? "bg-[#10B981] text-white" : "bg-slate-100 text-[#475569]"}>
                              {isPositive ? "YES" : "NO"}
                            </Badge>
                          </div>
                          <div className="mt-3">
                            <Progress value={pct} className="h-2" />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </div>
          )}

          {/* Заключение врача - сворачиваемый блок */}
          <Collapsible open={conclusionOpen} onOpenChange={setConclusionOpen}>
            <div className="border-t pt-6">
              <CollapsibleTrigger asChild>
                <Button
                  variant="ghost"
                  className="w-full flex items-center justify-between p-0 h-auto hover:bg-transparent"
                >
                  <h3 className="font-semibold text-lg">Заключение врача</h3>
                  {conclusionOpen ? (
                    <ChevronUp className="h-5 w-5 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-muted-foreground" />
                  )}
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-4">
                <div className="prose prose-sm max-w-none">
                  <p className="whitespace-pre-wrap">{reportText}</p>
                </div>
              </CollapsibleContent>
            </div>
          </Collapsible>

          {recommendations && (
            <div className="border-t pt-6">
              <h3 className="font-semibold text-lg mb-4">Рекомендации</h3>
              <div className="prose prose-sm max-w-none">
                <p className="whitespace-pre-wrap">{recommendations}</p>
              </div>
            </div>
          )}

          <div className="flex gap-2 pt-6 border-t justify-center">
            <Button size="sm" className="h-9 rounded-lg bg-[#2563EB] px-4 text-xs text-white hover:bg-[#1D4ED8] sm:text-sm">
              <FileDown className="mr-1.5 h-3.5 w-3.5" />
              Скачать PDF
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={onNewAnalysis}
              className="h-9 rounded-lg border-[#E2E8F0] px-4 text-xs sm:text-sm"
            >
              <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
              Новый анализ
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AnalysisResults;
