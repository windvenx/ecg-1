import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Activity, Menu } from "lucide-react";
import ECGAnalysisForm from "@/components/ECGAnalysisForm";
import VoiceAssistant from "@/components/VoiceAssistant";
import AppSidebar from "@/components/AppSidebar";
import type { User } from "@supabase/supabase-js";

const Dashboard = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const fetchHistory = async () => {
    const { error } = await supabase
      .from("ecg_history")
      .select("*")
      .order("date", { ascending: false });

    if (error) {
      console.error("Error fetching history:", error);
    }
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session }, error }) => {
      if (error && error.message?.includes("Refresh Token")) {
        supabase.auth.signOut();
        navigate("/login");
        setLoading(false);
        return;
      }

      if (session) {
        setUser(session.user);
        fetchHistory();
      } else {
        navigate("/login");
      }
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "TOKEN_REFRESHED" && !session) {
        supabase.auth.signOut();
        navigate("/login");
        return;
      }

      if (session) {
        setUser(session.user);
        fetchHistory();
      } else {
        setUser(null);
        navigate("/login");
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse-slow">
          <Activity className="h-12 w-12 text-[#2563EB]" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[#F8FAFC]">
      {/* Desktop sidebar */}
      <div className="hidden md:block">
        <AppSidebar
          open={false}
          onOpenChange={() => {}}
          userId={user?.id}
          variant="static"
          userLabel={user?.email}
        />
      </div>

      {/* Mobile sidebar */}
      <div className="md:hidden">
        <AppSidebar open={sidebarOpen} onOpenChange={setSidebarOpen} userId={user?.id} variant="sheet" userLabel={user?.email} />
      </div>

      <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex flex-shrink-0 items-center justify-between border-b border-[#E2E8F0] bg-white px-4 py-4 md:px-8">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="border-[#E2E8F0] md:hidden"
              onClick={() => setSidebarOpen(true)}
              aria-label="Открыть меню"
            >
              <Menu className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-lg font-bold text-[#0F172A] md:text-xl">Анализ ЭКГ</h1>
              <p className="text-sm text-[#475569]">Загрузите снимок для диагностики</p>
            </div>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            <div className="h-2 w-2 animate-pulse rounded-full bg-[#10B981]" />
            <span className="text-xs font-medium text-[#10B981]">ИИ готов к работе</span>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <ECGAnalysisForm userId={user?.id} />
        </div>

        <VoiceAssistant userId={user?.id} />
      </main>
    </div>
  );
};

export default Dashboard;
