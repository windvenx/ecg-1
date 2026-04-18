import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Activity, BookOpen, Clock, LogOut, Settings, ShieldCheck, UserCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import ECGHistory from "./sidebar/ECGHistory";
import ReferenceData from "./sidebar/ReferenceData";

interface AppSidebarProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string;
  variant?: "sheet" | "static";
  userLabel?: string;
}

const AppSidebar = ({ open, onOpenChange, userId, variant = "sheet", userLabel }: AppSidebarProps) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"history" | "reference" | "profile">("history");

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  const content = (
    <aside className="h-screen w-72 flex-shrink-0 overflow-hidden border-r border-[#E2E8F0] bg-white">
      <div className="flex h-full flex-col">
      {/* Лого */}
      <div className="flex-shrink-0 border-b border-[#E2E8F0] px-6 py-5">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB]">
            <Activity className="h-4 w-4 text-white" />
          </div>
          <span className="text-lg font-bold text-[#0F172A]">ECG-AI</span>
        </div>
        <p className="mt-1 text-xs text-[#475569]">Медицинская диагностика</p>
      </div>

      {/* Информация о враче */}
      <div className="flex-shrink-0 border-b border-[#E2E8F0] px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EFF6FF]">
            <UserCircle className="h-5 w-5 text-[#2563EB]" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-[#0F172A]">{userLabel || "Врач"}</p>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-[#10B981]">
              <ShieldCheck className="h-3 w-3" />
              Верифицирован
            </p>
          </div>
        </div>
      </div>

      <div className="flex-shrink-0 border-b border-[#E2E8F0] px-3 py-3">
        <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-[#475569]">Меню</p>
        <button
          type="button"
          onClick={() => setActiveTab("history")}
          className={`w-full rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors ${
            activeTab === "history"
              ? "bg-[#EFF6FF] text-[#0F172A]"
              : "text-[#475569] hover:bg-[#EFF6FF] hover:text-[#2563EB]"
          }`}
        >
          <span className="flex items-center gap-3">
            <Clock className="h-4 w-4 text-[#2563EB]" />
            История ЭКГ
          </span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("reference")}
          className={`mt-1 w-full rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors ${
            activeTab === "reference"
              ? "bg-[#EFF6FF] text-[#0F172A]"
              : "text-[#475569] hover:bg-[#EFF6FF] hover:text-[#2563EB]"
          }`}
        >
          <span className="flex items-center gap-3">
            <BookOpen className="h-4 w-4 text-[#10B981]" />
            Справочник
          </span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("profile")}
          className={`mt-1 w-full rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors ${
            activeTab === "profile"
              ? "bg-[#EFF6FF] text-[#0F172A]"
              : "text-[#475569] hover:bg-[#EFF6FF] hover:text-[#2563EB]"
          }`}
        >
          <span className="flex items-center gap-3">
            <Settings className="h-4 w-4 text-[#2563EB]" />
            Профиль
          </span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-3">
        {activeTab === "history" ? (
            <ECGHistory userId={userId} />
          ) : null}

        {activeTab === "reference" ? (
            <ReferenceData userId={userId} />
          ) : null}

        {activeTab === "profile" ? (
            <div className="space-y-6 rounded-xl border border-[#E2E8F0] bg-white p-6">
              <div className="space-y-2">
                <h3 className="flex items-center gap-2 font-medium text-[#0F172A]">
                  <Settings className="h-4 w-4" />
                  Настройки
                </h3>
                <p className="text-sm text-[#475569]">Управление настройками аккаунта</p>
              </div>

              <Button
                variant="destructive"
                onClick={handleLogout}
                className="w-full"
              >
                <LogOut className="mr-2 h-4 w-4" />
                Выйти из аккаунта
              </Button>
            </div>
          ) : null}
      </div>

      <div className="flex-shrink-0 border-t border-[#E2E8F0] px-6 py-4">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2 text-sm text-[#475569] transition-colors hover:text-[#0F172A]"
        >
          <LogOut className="h-4 w-4" />
          Выйти
        </button>
      </div>
      </div>
    </aside>
  );

  if (variant === "static") {
    return content;
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[360px] p-0 sm:w-[420px]">
        <SheetHeader className="border-b border-[#E2E8F0] px-6 py-4">
          <SheetTitle className="text-[#0F172A]">Меню</SheetTitle>
        </SheetHeader>
        <div className="h-[calc(100vh-72px)] overflow-hidden">{content}</div>
      </SheetContent>
    </Sheet>
  );
};

export default AppSidebar;
