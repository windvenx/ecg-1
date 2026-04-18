import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle2, Eye, EyeOff } from "lucide-react";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  // Очистка поврежденной сессии при загрузке страницы логина
  useEffect(() => {
    const clearInvalidSession = async () => {
      const { error } = await supabase.auth.getSession();
      if (error && error.message?.includes("Refresh Token")) {
        await supabase.auth.signOut();
      }
    };
    clearInvalidSession();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      toast({
        title: "Вход выполнен успешно",
        description: "Добро пожаловать!",
      });
      navigate("/dashboard");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Неизвестная ошибка";
      toast({
        title: "Ошибка входа",
        description: message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="grid min-h-screen lg:grid-cols-2">
        <aside className="relative hidden overflow-hidden bg-[#0F172A] text-white lg:flex lg:flex-col">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(37,99,235,0.35),_transparent_40%),radial-gradient(circle_at_bottom_right,_rgba(16,185,129,0.25),_transparent_35%)]" />
          <div className="relative flex h-full flex-col justify-between px-12 py-12">
            <div>
              <div className="inline-flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/10">
                  <span className="text-sm font-semibold">ECG</span>
                </div>
                <div>
                  <h1 className="text-2xl font-semibold tracking-tight">ECG-AI</h1>
                  <p className="mt-1 text-sm text-white/70">Интеллектуальная диагностика сердца</p>
                </div>
              </div>

              <div className="mt-12 space-y-4">
                {[
                  "Точность анализа 94%",
                  "Работает без интернета",
                  "4 класса кардиодиагностики",
                ].map((item) => (
                  <div key={item} className="flex items-center gap-3 text-sm text-white/85">
                    <CheckCircle2 className="h-5 w-5 text-[#10B981]" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <p className="text-xs text-white/55">
              Только для верифицированных медицинских специалистов
            </p>
          </div>
        </aside>

        <main className="flex items-center justify-center px-4 py-12">
          <div className="w-full max-w-md">
            <div className="mb-8">
              <p className="text-sm font-semibold text-[#2563EB]">ECG-AI</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#0F172A]">
                Вход в систему
              </h2>
              <p className="mt-2 text-sm text-[#475569]">
                Доступ только для медицинских работников
              </p>
            </div>

            <Card className="rounded-2xl border border-[#E2E8F0] shadow-sm">
              <CardHeader className="space-y-1">
                <CardTitle className="text-base font-semibold text-[#0F172A]">
                  Авторизация
                </CardTitle>
                <CardDescription className="text-[#475569]">
                  Введите email и пароль
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleLogin} className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="doctor@hospital.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="border-[#E2E8F0]"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="password">Пароль</Label>
                    <div className="relative">
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="border-[#E2E8F0] pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#475569] transition hover:text-[#0F172A]"
                        aria-label={showPassword ? "Скрыть пароль" : "Показать пароль"}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full rounded-lg bg-[#2563EB] text-white hover:bg-[#1D4ED8]"
                    disabled={loading}
                  >
                    {loading ? "Вход..." : "Войти"}
                  </Button>

                  <div className="relative py-2">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-[#E2E8F0]" />
                    </div>
                    <div className="relative flex justify-center">
                      <span className="bg-white px-3 text-xs text-[#475569]">или</span>
                    </div>
                  </div>

                  <div className="text-center text-sm text-[#475569]">
                    Нет аккаунта?{" "}
                    <Link to="/register" className="font-medium text-[#2563EB] hover:underline">
                      Подать заявку на верификацию
                    </Link>
                  </div>

                  <p className="text-xs leading-5 text-[#475569]">
                    Нажимая «Войти», вы подтверждаете что являетесь лицензированным медицинским специалистом
                  </p>
                </form>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Login;
