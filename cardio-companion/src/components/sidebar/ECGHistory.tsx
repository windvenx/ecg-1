import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FileText, Calendar, Eye, ImageIcon, Database, RefreshCcw, Layout, Smartphone, Activity, Info } from "lucide-react";
import { format } from "date-fns";
import { ru } from "date-fns/locale";

interface ECGHistoryProps {
  userId: string;
}

interface UnifiedRecord {
  id: string;
  date: string;
  source: 'web' | 'mobile';
  title: string;
  results: any;
  image_url?: string;
}

const ECGHistory = ({ userId }: ECGHistoryProps) => {
  const [records, setRecords] = useState<UnifiedRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRecord, setSelectedRecord] = useState<UnifiedRecord | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  useEffect(() => {
    if (userId) {
      fetchUnifiedHistory();
    }
  }, [userId]);

  const fetchUnifiedHistory = async () => {
    setLoading(true);
    try {
      const { data: webData } = await supabase
        .from('ecg_scans')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      const { data: mobileData } = await supabase
        .from('ecg_history')
        .select('*')
        .eq('user_id', userId)
        .order('date', { ascending: false });

      const unified: UnifiedRecord[] = [
        ...(webData || []).map(item => ({
          id: item.id,
          date: item.created_at,
          source: 'web' as const,
          title: `Веб-анализ: ${item.file_name}`,
          results: item.final_analysis || item.gemini_result || [],
          image_url: item.file_url
        })),
        ...(mobileData || []).map(item => ({
          id: item.id,
          date: item.date,
          source: 'mobile' as const,
          title: `Моб-анализ #${item.local_id || item.id.slice(0,4)}`,
          results: item.results,
          image_url: item.image_url
        }))
      ];

      unified.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setRecords(unified);
    } catch (error) {
      console.error('Error fetching unified history:', error);
    } finally {
      setLoading(false);
    }
  };

  const openDetails = (record: UnifiedRecord) => {
    setSelectedRecord(record);
    setDetailsOpen(true);
  };

  const parseResults = (results: any) => {
    if (Array.isArray(results)) return results;
    if (typeof results === 'string') {
      try { return JSON.parse(results); } catch (e) { return []; }
    }
    if (results && typeof results === 'object') {
      // Если это объект (формат веб-анализа), превращаем в массив для отображения
      return [
        { label: 'ЧСС', value: results.heart_rate },
        { label: 'Ритм', value: results.rhythm },
        { label: 'Диагноз', value: results.diagnosis, is_positive: results.urgency !== 'норма' }
      ];
    }
    return [];
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col bg-accent/5">
      <div className="p-4 border-b flex justify-between items-center bg-card shadow-sm flex-shrink-0">
        <h3 className="font-semibold flex items-center gap-2">
          <Database className="h-4 w-4 text-primary" />
          Все обследования
        </h3>
        <Button variant="ghost" size="icon" onClick={fetchUnifiedHistory} className="h-8 w-8">
          <RefreshCcw className="h-4 w-4" />
        </Button>
      </div>

      <div className="relative">
        <div>
          <div className="space-y-4 p-4 pb-20">
            {records.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4 opacity-20" />
                <p className="text-muted-foreground font-medium">История пока пуста</p>
                <p className="text-sm text-muted-foreground mt-1 px-4 text-balance">
                  Сделайте анализ на сайте или синхронизируйте данные с телефона.
                </p>
              </div>
            ) : (
              records.map((record) => (
                <Card key={record.id} className="overflow-hidden border-primary/10 hover:border-primary/30 transition-all shadow-sm group">
                  <CardHeader className="p-4 pb-2 bg-muted/30">
                    <div className="flex justify-between items-start">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
                          {record.source === 'web' ? (
                            <span className="flex items-center gap-1 text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                              <Layout className="h-2.5 w-2.5" /> Web
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-purple-600 bg-purple-50 px-1.5 py-0.5 rounded">
                              <Smartphone className="h-2.5 w-2.5" /> Mobile
                            </span>
                          )}
                          <span className="flex items-center gap-1">
                            <Calendar className="h-2.5 w-2.5" />
                            {format(new Date(record.date), "d MMM yyyy, HH:mm", { locale: ru })}
                          </span>
                        </div>
                        <CardTitle className="text-sm font-bold truncate max-w-[180px]">
                          {record.title}
                        </CardTitle>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="h-7 w-7 p-0 rounded-full hover:bg-primary/10 hover:text-primary"
                        onClick={() => openDetails(record)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="p-4 pt-3 space-y-2">
                    <div className="flex flex-wrap gap-1.5">
                      {parseResults(record.results).slice(0, 3).map((res: any, idx: number) => (
                        <Badge 
                          key={idx} 
                          variant={res.is_positive ? "destructive" : "secondary"}
                          className="text-[9px] py-0 px-1.5 font-medium"
                        >
                          {res.label || 'Инфо'}: {res.probability || res.value || '...'}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>

      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] p-0 overflow-hidden flex flex-col sm:flex-row bg-card border-primary/20">
          {/* Левая часть: Снимок ЭКГ */}
          <div className="flex-[2] bg-black/95 flex items-center justify-center relative min-h-[300px]">
            {selectedRecord?.image_url ? (
              <img 
                src={selectedRecord.image_url} 
                alt="ECG Scan" 
                className="max-w-full max-h-full object-contain"
              />
            ) : (
              <div className="text-white/20 flex flex-col items-center gap-2">
                <ImageIcon className="h-12 w-12" />
                <p className="text-sm">Снимок недоступен</p>
              </div>
            )}
            <Badge className="absolute top-4 left-4 bg-primary/20 backdrop-blur-md text-white border-none uppercase text-[10px]">
              {selectedRecord?.source}
            </Badge>
          </div>

          {/* Правая часть: Результаты анализа */}
          <div className="flex-1 p-6 flex flex-col border-l border-primary/10">
            <DialogHeader className="mb-6">
              <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1 uppercase tracking-tighter font-bold">
                <Calendar className="h-3.5 w-3.5" />
                {selectedRecord && format(new Date(selectedRecord.date), "d MMMM yyyy, HH:mm", { locale: ru })}
              </div>
              <DialogTitle className="text-xl font-bold text-primary">
                Результаты анализа
              </DialogTitle>
            </DialogHeader>

            <ScrollArea className="flex-1 pr-4">
              <div className="space-y-6 pb-6">
                {/* Карточка основного диагноза */}
                <div className="bg-primary/5 border border-primary/10 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2 text-primary">
                    <Activity className="h-4 w-4" />
                    <span className="text-xs font-bold uppercase">Заключение</span>
                  </div>
                  <p className="text-sm font-semibold leading-relaxed">
                    {typeof selectedRecord?.results === 'object' && !Array.isArray(selectedRecord.results) 
                      ? selectedRecord.results.diagnosis 
                      : parseResults(selectedRecord?.results).find((r:any) => r.label === 'Диагноз')?.value || "Анализ завершен"}
                  </p>
                </div>

                {/* Список всех параметров */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Info className="h-4 w-4" />
                    <span className="text-xs font-bold uppercase">Детали обследования</span>
                  </div>
                  
                  {(() => {
                    const results = selectedRecord?.results;
                    if (results && typeof results === 'object' && !Array.isArray(results)) {
                      return (
                        <div className="grid grid-cols-1 gap-2">
                          <div className="flex justify-between p-2 rounded-lg bg-muted/50 text-sm">
                            <span className="text-muted-foreground">ЧСС</span>
                            <span className="font-bold">{results.heart_rate}</span>
                          </div>
                          <div className="flex justify-between p-2 rounded-lg bg-muted/50 text-sm">
                            <span className="text-muted-foreground">Ритм</span>
                            <span className="font-bold">{results.rhythm}</span>
                          </div>
                          <div className="p-2 rounded-lg bg-muted/50 space-y-1">
                            <p className="text-xs text-muted-foreground">Находки</p>
                            <ul className="text-sm list-disc list-inside">
                              {results.main_findings?.map((f:string, i:number) => <li key={i}>{f}</li>)}
                            </ul>
                          </div>
                        </div>
                      );
                    }
                    
                    return parseResults(selectedRecord?.results).map((res: any, idx: number) => (
                      <div key={idx} className="flex justify-between items-center p-3 rounded-xl bg-muted/30 border border-transparent hover:border-primary/10 transition-all">
                        <span className="text-xs font-medium text-muted-foreground">{res.label}</span>
                        <span className={`text-sm font-bold ${res.is_positive ? 'text-red-600' : 'text-foreground'}`}>
                          {res.probability ? `${res.probability}%` : res.value}
                        </span>
                      </div>
                    ));
                  })()}
                </div>
              </div>
            </ScrollArea>

            <Button className="mt-4 w-full shadow-lg" onClick={() => setDetailsOpen(false)}>
              Закрыть
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ECGHistory;
