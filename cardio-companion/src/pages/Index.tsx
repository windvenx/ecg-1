import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CloudUpload,
  Clock,
  Cpu,
  HeartCrack,
  ImageUp,
  Smartphone,
  MonitorSmartphone,
} from "lucide-react";
import { PulseFitHero } from "@/components/ui/pulse-fit-hero";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { InfoCard } from "@/components/ui/info-card";

const fadeInUp = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0 },
};

const sectionTransition = { duration: 0.55, ease: "easeOut" as const };

const ecgCards = [
  {
    title: "MI (Инфаркт)",
    image:
      "https://images.unsplash.com/photo-1581056771107-24ca5f033842?auto=format&fit=crop&w=900&q=80",
  },
  {
    title: "Normal (Норма)",
    image:
      "https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=900&q=80",
  },
  {
    title: "Abnormal (Аномалия)",
    image:
      "https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=900&q=80",
  },
  {
    title: "History MI",
    image:
      "https://images.unsplash.com/photo-1581594693702-fbdc51b2763b?auto=format&fit=crop&w=900&q=80",
  },
];

const problemCards = [
  {
    icon: HeartCrack,
    title: "27.1% смертей в мире — от ССЗ",
    description: "Сердечно-сосудистые заболевания — главная причина смертности",
  },
  {
    icon: AlertTriangle,
    title: "Только 60% точность алгоритмов",
    description: "Традиционные методы диагностики дают высокий процент ошибок",
  },
  {
    icon: Clock,
    title: "5 минут — анализ врача вручную",
    description: "Ручная расшифровка ЭКГ занимает критически много времени",
  },
];

const mobileFeatures = [
  "Офлайн-анализ без интернета",
  "PyTorch Lite модель прямо на устройстве",
  "Автосинхронизация при появлении сети",
  "История всех обследований",
];

const webFeatures = [
  "Загрузка и анализ через браузер",
  "ИИ-сервер на Hugging Face",
  "Просмотр детальных результатов",
  "Единая история с мобильным",
];

const stack = [
  "Python",
  "PyTorch",
  "ConvNeXt",
  "Flutter",
  "React",
  "TypeScript",
  "Supabase",
  "FastAPI",
  "Hugging Face",
];

const MotionSection = ({
  id,
  className,
  children,
}: {
  id?: string;
  className?: string;
  children: ReactNode;
}) => (
  <motion.section
    id={id}
    variants={fadeInUp}
    initial="hidden"
    whileInView="visible"
    viewport={{ once: true, amount: 0.2 }}
    transition={sectionTransition}
    className={className}
  >
    {children}
  </motion.section>
);

const Index = () => {
  return (
    <div className="bg-white text-slate-900">
      <PulseFitHero
        logo="ECG-AI"
        navigation={["Возможности", "Как работает", "Технологии", "О проекте"]}
        title="Диагностика сердца за 1 минуту. Без интернета."
        subtitle="Интеллектуальная система на основе ИИ для анализа ЭКГ. Работает оффлайн на телефоне и онлайн через браузер. Точность — 94%."
        primaryAction={{ label: "Открыть веб-приложение", href: "/login" }}
        secondaryAction={{ label: "Смотреть демо", href: "#как-работает" }}
        disclaimer="* Не требует постоянного подключения к интернету"
        socialProof={{ text: "Анализирует 4 класса кардиологических состояний" }}
        cards={ecgCards}
      />

      <MotionSection id="problem" className="bg-[#F8FAFC] py-20 lg:py-28">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mx-auto max-w-3xl text-center">
            <Badge className="rounded-full bg-blue-50 px-4 py-1.5 text-sm font-medium text-blue-700 hover:bg-blue-50">
              Почему это важно
            </Badge>
            <h2 className="mt-6 text-3xl font-semibold tracking-tight text-[#0F172A] md:text-4xl">
              Проблема, которую решает ECG-AI
            </h2>
            <p className="mt-4 text-lg text-[#475569]">
              Система помогает быстрее и точнее интерпретировать ЭКГ там, где время и доступ к
              специалисту критичны.
            </p>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {problemCards.map(({ icon: Icon, title, description }) => (
              <Card
                key={title}
                className="rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1"
              >
                <CardContent className="p-8">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-[#2563EB]">
                    <Icon className="h-7 w-7" />
                  </div>
                  <h3 className="mt-6 text-2xl font-semibold text-[#0F172A]">{title}</h3>
                  <p className="mt-4 leading-7 text-[#475569]">{description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </MotionSection>

      <MotionSection id="solution" className="bg-[#EFF6FF] py-20 lg:py-28">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mx-auto max-w-3xl text-center">
            <Badge className="rounded-full bg-white px-4 py-1.5 text-sm font-medium text-blue-700 hover:bg-white">
              Решение
            </Badge>
            <h2 className="mt-6 text-3xl font-semibold tracking-tight text-[#0F172A] md:text-4xl">
              ECG-AI решает эти проблемы
            </h2>
          </div>

          <div className="mt-14 overflow-hidden rounded-[28px] border border-blue-100 bg-white shadow-sm">
            <div className="grid grid-cols-3 bg-slate-50 px-6 py-4 text-sm font-semibold text-slate-500">
              <div>Метод</div>
              <div>Скорость</div>
              <div>Точность</div>
            </div>
            {[
              ["Врач", "5 мин", "80%"],
              ["Алгоритм", "3.5 мин", "60%"],
              ["ECG-AI ✓", "1 мин", "99%"],
            ].map(([method, speed, accuracy]) => {
              const isBest = method.includes("ECG-AI");
              return (
                <div
                  key={method}
                  className={`grid grid-cols-3 px-6 py-5 text-base md:text-lg ${
                    isBest
                      ? "bg-[#2563EB] font-semibold text-white"
                      : "border-t border-slate-100 text-slate-700"
                  }`}
                >
                  <div>{method}</div>
                  <div>{speed}</div>
                  <div>{accuracy}</div>
                </div>
              );
            })}
          </div>
        </div>
      </MotionSection>

      <section id="how-it-works" className="bg-white py-24">
        <div className="mx-auto max-w-6xl px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-20 text-center"
          >
            <span className="text-sm font-semibold uppercase tracking-widest text-[#2563EB]">
              Принцип работы
            </span>
            <h2 className="mt-3 mb-4 text-4xl font-bold text-[#0F172A]">Четыре шага до диагноза</h2>
            <p className="mx-auto max-w-xl text-[#475569]">
              Система работает автономно — от загрузки снимка до получения результата менее чем за минуту
            </p>
          </motion.div>

          <div className="flex flex-col gap-24">
            <InfoCard
              step="01"
              label="Загрузка"
              title="Загрузи снимок ЭКГ"
              description="Выберите изображение ЭКГ из галереи телефона или загрузите файл через браузер. Поддерживаются форматы JPG, PNG. Никаких специальных требований к оборудованию."
              mediaSrc="https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800&h=450&fit=crop"
              mediaAlt="Загрузка ЭКГ"
              icon={<ImageUp className="h-5 w-5" />}
            />

            <InfoCard
              step="02"
              label="Анализ ИИ"
              title="Нейросеть анализирует снимок"
              description="Собственная модель ConvNeXt, обученная на 4640 снимках ЭКГ, обрабатывает изображение. Точность — 94%. Работает локально на устройстве без передачи данных на сторонние сервера."
              mediaSrc="https://images.unsplash.com/photo-1559757175-5700dde675bc?w=800&h=450&fit=crop"
              mediaAlt="ИИ анализ"
              icon={<Cpu className="h-5 w-5" />}
              reverse
            />

            <InfoCard
              step="03"
              label="Результат"
              title="Получи диагноз по 4 классам"
              description="Система выдаёт вероятности для каждого класса: MI (Инфаркт), Normal (Норма), Abnormal (Аномалия), History_MI (История инфаркта). Результат с вердиктом YES/NO и процентами уверенности."
              mediaSrc="https://images.unsplash.com/photo-1551190822-a9333d879b1f?w=800&h=450&fit=crop"
              mediaAlt="Результаты диагноза"
              icon={<Activity className="h-5 w-5" />}
            />

            <InfoCard
              step="04"
              label="Синхронизация"
              title="Данные сохраняются в облако"
              description="При наличии интернета результат автоматически выгружается в защищённую базу данных Supabase. История доступна и в мобильном приложении, и на веб-сайте одновременно."
              mediaSrc="https://images.unsplash.com/photo-1614064641938-3bbee52942c7?w=800&h=450&fit=crop"
              mediaAlt="Облачная синхронизация"
              icon={<CloudUpload className="h-5 w-5" />}
              reverse
            />
          </div>
        </div>
      </section>

      <MotionSection id="features" className="bg-[#F8FAFC] py-20 lg:py-28">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mx-auto max-w-3xl text-center">
            <Badge className="rounded-full bg-blue-50 px-4 py-1.5 text-sm font-medium text-blue-700 hover:bg-blue-50">
              Возможности
            </Badge>
            <h2 className="mt-6 text-3xl font-semibold tracking-tight text-[#0F172A] md:text-4xl">
              Единая экосистема для мобильного и веб-анализа
            </h2>
          </div>

          <div className="mt-14 grid gap-6 lg:grid-cols-2">
            <Card className="rounded-[28px] border border-gray-100 bg-white shadow-sm">
              <CardContent className="p-8">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-[#2563EB]">
                    <Smartphone className="h-7 w-7" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-semibold text-[#0F172A]">Мобильное приложение Flutter</h3>
                    <p className="mt-1 text-[#475569]">Автономный анализ прямо на устройстве</p>
                  </div>
                </div>
                <ul className="mt-8 space-y-4 text-[#475569]">
                  {mobileFeatures.map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <span className="mt-1 h-2.5 w-2.5 rounded-full bg-[#10B981]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card className="rounded-[28px] border border-gray-100 bg-white shadow-sm">
              <CardContent className="p-8">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-[#10B981]">
                    <MonitorSmartphone className="h-7 w-7" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-semibold text-[#0F172A]">Веб-приложение React</h3>
                    <p className="mt-1 text-[#475569]">Быстрый доступ через браузер и общую базу</p>
                  </div>
                </div>
                <ul className="mt-8 space-y-4 text-[#475569]">
                  {webFeatures.map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <span className="mt-1 h-2.5 w-2.5 rounded-full bg-[#2563EB]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </MotionSection>

      <MotionSection id="tech" className="bg-white py-20 lg:py-28">
        <div className="mx-auto max-w-6xl px-4 text-center">
          <Badge className="rounded-full bg-slate-100 px-4 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100">
            Технологический стек
          </Badge>
          <h2 className="mt-6 text-3xl font-semibold tracking-tight text-[#0F172A] md:text-4xl">
            Технологический стек
          </h2>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            {stack.map((item) => (
              <span
                key={item}
                className="rounded-full border border-slate-200 bg-slate-50 px-5 py-2.5 text-sm font-medium text-slate-700"
              >
                {item}
              </span>
            ))}
          </div>
          <p className="mx-auto mt-8 max-w-3xl text-lg text-[#475569]">
            Нейросеть обучена на 4640 изображениях ЭКГ методом Transfer Learning.
          </p>
        </div>
      </MotionSection>

      <MotionSection id="cta" className="bg-[#0F172A] py-20 lg:py-28">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-white md:text-5xl">
            Попробуй ECG-AI прямо сейчас
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-300">
            Анализ ЭКГ занимает меньше минуты.
          </p>
          <Button
            asChild
            size="lg"
            className="mt-10 h-12 rounded-full bg-[#2563EB] px-8 text-base text-white hover:bg-[#1D4ED8]"
          >
            <Link to="/login">
              Открыть приложение
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </MotionSection>
    </div>
  );
};

export default Index;
