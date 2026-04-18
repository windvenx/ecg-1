import { useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { FileUp, Shield, CheckCircle2 } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const Register = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);

  // UI-only verification fields (не отправляются в Supabase, пока нет ТЗ на backend)
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [specialization, setSpecialization] = useState<string>("");
  const [licenseNumber, setLicenseNumber] = useState("");
  const [workplace, setWorkplace] = useState("");
  const [docFile, setDocFile] = useState<File | null>(null);

  const navigate = useNavigate();
  const { toast } = useToast();

  const stepLabel = useMemo(() => {
    if (currentStep === 1) return "Личные данные";
    if (currentStep === 2) return "Медицинские документы";
    return "Подтверждение";
  }, [currentStep]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
      });

      if (authError) throw authError;

      if (authData.user) {
        const { error: profileError } = await supabase
          .from("profiles")
          .upsert({
            id: authData.user.id,
            full_name: fullName,
          });

        if (profileError) {
          console.error("Profile creation/update error:", profileError);
          // Не прерываем регистрацию, так как пользователь уже создан в auth
        }
      }

      toast({
        title: "Регистрация успешна",
        description: "Добро пожаловать!",
      });
      setCurrentStep(3);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Неизвестная ошибка";
      toast({
        title: "Ошибка регистрации",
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
          <div className="w-full max-w-xl">
            <div className="mb-8">
              <p className="text-sm font-semibold text-[#2563EB]">ECG-AI</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#0F172A]">
                Верификация врача
              </h2>
              <p className="mt-2 text-sm text-[#475569]">
                {stepLabel}
              </p>
            </div>

            <Card className="rounded-2xl border border-[#E2E8F0] shadow-sm">
              <CardHeader className="space-y-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base font-semibold text-[#0F172A]">
                    Шаг {currentStep} из 3
                  </CardTitle>
                  <CardDescription className="text-[#475569]">
                    {stepLabel}
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  {[1, 2, 3].map((n) => (
                    <div
                      key={n}
                      className={`h-2 flex-1 rounded-full ${
                        n <= currentStep ? "bg-[#2563EB]" : "bg-[#E2E8F0]"
                      }`}
                    />
                  ))}
                </div>
              </CardHeader>

              <CardContent>
                {currentStep === 3 ? (
                  <div className="py-6 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#2563EB]">
                      <Shield className="h-8 w-8" />
                    </div>
                    <h3 className="mt-6 text-2xl font-semibold text-[#0F172A]">
                      Заявка отправлена
                    </h3>
                    <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#475569]">
                      Ваши документы переданы на проверку администратору. После верификации вы получите письмо на указанный email.
                    </p>
                    <p className="mt-4 text-sm font-medium text-[#475569]">
                      Обычно 1–2 рабочих дня
                    </p>

                    <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
                      <Button asChild variant="outline" className="rounded-lg border-[#E2E8F0]">
                        <Link to="/">Вернуться на главную</Link>
                      </Button>
                      <Button
                        asChild
                        className="rounded-lg bg-[#2563EB] text-white hover:bg-[#1D4ED8]"
                      >
                        <Link to="/login">Уже верифицирован? Войти</Link>
                      </Button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleRegister} className="space-y-6">
                    {currentStep === 1 ? (
                      <>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div className="space-y-2">
                            <Label htmlFor="firstName">Имя</Label>
                            <Input
                              id="firstName"
                              value={firstName}
                              onChange={(e) => setFirstName(e.target.value)}
                              placeholder="Иван"
                              className="border-[#E2E8F0]"
                              required
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="lastName">Фамилия</Label>
                            <Input
                              id="lastName"
                              value={lastName}
                              onChange={(e) => setLastName(e.target.value)}
                              placeholder="Иванов"
                              className="border-[#E2E8F0]"
                              required
                            />
                          </div>
                        </div>

                        {/* скрытое поле, чтобы не менять существующую логику fullName */}
                        <input
                          type="hidden"
                          value={fullName}
                          readOnly
                        />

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
                          <Input
                            id="password"
                            type="password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            minLength={6}
                            className="border-[#E2E8F0]"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="confirmPassword">Подтвердить пароль</Label>
                          <Input
                            id="confirmPassword"
                            type="password"
                            placeholder="••••••••"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="border-[#E2E8F0]"
                            required
                            minLength={6}
                          />
                        </div>

                        <div className="flex items-center justify-between gap-3 pt-2">
                          <div className="text-sm text-[#475569]">
                            Уже есть аккаунт?{" "}
                            <Link to="/login" className="font-medium text-[#2563EB] hover:underline">
                              Войти
                            </Link>
                          </div>
                          <Button
                            type="button"
                            className="rounded-lg bg-[#2563EB] text-white hover:bg-[#1D4ED8]"
                            onClick={() => {
                              const name = `${firstName} ${lastName}`.trim();
                              setFullName(name);
                              setCurrentStep(2);
                            }}
                            disabled={loading}
                          >
                            Далее →
                          </Button>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="space-y-1">
                          <h3 className="text-lg font-semibold text-[#0F172A]">Подтверждение квалификации</h3>
                          <p className="text-sm text-[#475569]">
                            Для доступа к системе необходима верификация
                          </p>
                        </div>

                        <div className="space-y-2">
                          <Label>Специализация</Label>
                          <Select value={specialization} onValueChange={setSpecialization}>
                            <SelectTrigger className="border-[#E2E8F0]">
                              <SelectValue placeholder="Выберите специализацию" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="cardio">Кардиолог</SelectItem>
                              <SelectItem value="therapy">Терапевт</SelectItem>
                              <SelectItem value="icu">Реаниматолог</SelectItem>
                              <SelectItem value="er">Врач скорой</SelectItem>
                              <SelectItem value="other">Другое</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="license">Номер лицензии / Диплома</Label>
                          <Input
                            id="license"
                            value={licenseNumber}
                            onChange={(e) => setLicenseNumber(e.target.value)}
                            placeholder="Например: KZ-123456"
                            className="border-[#E2E8F0]"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="workplace">Место работы / Больница</Label>
                          <Input
                            id="workplace"
                            value={workplace}
                            onChange={(e) => setWorkplace(e.target.value)}
                            placeholder="ГКБ №1"
                            className="border-[#E2E8F0]"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label>Загрузить скан документа</Label>
                          <label
                            className="group flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#CBD5E0] bg-white px-6 py-10 text-center transition hover:border-[#2563EB] hover:bg-[#EFF6FF]"
                          >
                            <input
                              type="file"
                              className="hidden"
                              accept=".pdf,.png,.jpg,.jpeg"
                              onChange={(e) => setDocFile(e.target.files?.[0] ?? null)}
                            />
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-50 text-[#2563EB] transition group-hover:bg-white">
                              <FileUp className="h-6 w-6" />
                            </div>
                            <p className="mt-4 text-sm font-medium text-[#0F172A]">
                              Перетащите файл или нажмите для выбора
                            </p>
                            <p className="mt-1 text-xs text-[#475569]">PDF, JPG, PNG — до 10 МБ</p>
                            {docFile ? (
                              <p className="mt-3 text-xs font-medium text-[#10B981]">
                                Выбран файл: {docFile.name}
                              </p>
                            ) : null}
                          </label>
                        </div>

                        <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:justify-between">
                          <Button
                            type="button"
                            variant="outline"
                            className="rounded-lg border-[#E2E8F0]"
                            onClick={() => setCurrentStep(1)}
                            disabled={loading}
                          >
                            ← Назад
                          </Button>
                          <Button
                            type="submit"
                            className="rounded-lg bg-[#2563EB] text-white hover:bg-[#1D4ED8]"
                            disabled={loading}
                          >
                            {loading ? "Отправка..." : "Далее →"}
                          </Button>
                        </div>
                      </>
                    )}
                  </form>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Register;
