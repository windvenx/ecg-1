import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Upload, Camera, Image, FileText, X, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";

interface StepOneProps {
  ecgFile: File | null;
  setEcgFile: (file: File | null) => void;
  onNext: () => void;
}

const StepOne = ({ ecgFile, setEcgFile, onNext }: StepOneProps) => {
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const validTypes = [
    "application/pdf",
    "image/png",
    "image/jpeg",
    "image/jpg",
    "image/webp",
    "image/heic",
    "image/heif"
  ];

  const validateAndSetFile = async (file: File) => {
    setIsProcessing(true);
    
    try {
      // Проверка размера файла (макс 20MB)
      const maxSize = 20 * 1024 * 1024;
      if (file.size > maxSize) {
        toast({
          title: "Файл слишком большой",
          description: "Максимальный размер файла: 20 МБ",
          variant: "destructive",
        });
        return;
      }

      // Проверка типа файла
      const fileExtension = file.name.split('.').pop()?.toLowerCase();
      const isValidType = validTypes.includes(file.type) || 
                          ['heic', 'heif', 'pdf', 'png', 'jpg', 'jpeg', 'webp'].includes(fileExtension || '');
      
      if (!isValidType) {
        toast({
          title: "Неверный формат файла",
          description: "Поддерживаются: PDF, PNG, JPG, JPEG, WEBP, HEIC",
          variant: "destructive",
        });
        return;
      }

      // Для HEIC/HEIF - показываем предупреждение что нужно конвертировать
      if (file.type === 'image/heic' || file.type === 'image/heif' || 
          fileExtension === 'heic' || fileExtension === 'heif') {
        toast({
          title: "Формат HEIC",
          description: "Рекомендуется конвертировать в JPG для лучшей совместимости. Попробуем обработать как есть.",
        });
      }

      // Для изображений - проверяем что файл читается
      if (file.type.startsWith('image/') || 
          ['png', 'jpg', 'jpeg', 'webp', 'heic', 'heif'].includes(fileExtension || '')) {
        await new Promise<void>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve();
          reader.onerror = () => reject(new Error('Не удалось прочитать файл'));
          reader.readAsDataURL(file);
        });
      }

      setEcgFile(file);
      toast({
        title: "Файл загружен",
        description: file.name,
      });
    } catch (error) {
      console.error("File validation error:", error);
      toast({
        title: "Ошибка загрузки",
        description: "Не удалось обработать файл. Попробуйте другой формат.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      validateAndSetFile(file);
    }
    // Сброс значения input для повторной загрузки того же файла
    e.target.value = '';
  };

  const handleNext = () => {
    if (!ecgFile) {
      toast({
        title: "Загрузите файл",
        description: "Пожалуйста, загрузите файл ЭКГ",
        variant: "destructive",
      });
      return;
    }
    onNext();
  };

  const clearFile = () => {
    setEcgFile(null);
  };

  const openGallery = () => {
    fileInputRef.current?.click();
  };

  const openCamera = () => {
    cameraInputRef.current?.click();
  };

  const getFileIcon = () => {
    if (!ecgFile) return null;
    if (ecgFile.type === 'application/pdf') {
      return <FileText className="h-8 w-8 text-primary" />;
    }
    return <Image className="h-8 w-8 text-primary" />;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' Б';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' КБ';
    return (bytes / (1024 * 1024)).toFixed(1) + ' МБ';
  };

  return (
    <Card className="rounded-2xl border border-[#E2E8F0] shadow-sm">
      <CardContent className="space-y-6 p-8">
        <div>
          <Label className="text-base text-[#0F172A]">Загрузите файл ЭКГ</Label>
          <p className="mt-1 mb-4 text-sm text-[#475569]">
            Поддерживаемые форматы: PDF, PNG, JPG, JPEG, WEBP
          </p>

        {/* Скрытые input элементы */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,.pdf"
          onChange={handleFileChange}
          className="hidden"
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileChange}
          className="hidden"
        />

        {!ecgFile ? (
          <div className="space-y-4">
            {/* Основная область загрузки */}
            <div 
              className="cursor-pointer rounded-xl border-2 border-dashed border-[#CBD5E0] bg-white p-8 text-center transition-colors hover:border-[#2563EB] hover:bg-[#EFF6FF]"
              onClick={openGallery}
            >
              <div className="flex flex-col items-center gap-3">
                {isProcessing ? (
                  <>
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#EFF6FF]">
                      <Loader2 className="h-8 w-8 animate-spin text-[#2563EB]" />
                    </div>
                    <p className="text-sm font-medium text-[#0F172A]">Обработка файла...</p>
                  </>
                ) : (
                  <>
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#EFF6FF]">
                      <Upload className="h-8 w-8 text-[#2563EB]" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[#0F172A]">
                        Нажмите для выбора файла
                      </p>
                      <p className="mt-1 text-xs text-[#475569]">
                        или перетащите файл сюда
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Кнопки для мобильных устройств */}
            <div className="grid grid-cols-2 gap-3">
              <Button 
                type="button"
                variant="outline" 
                onClick={openGallery}
                disabled={isProcessing}
                className="flex items-center gap-2 border-[#E2E8F0]"
              >
                <Image className="h-4 w-4" />
                Из галереи
              </Button>
              <Button 
                type="button"
                variant="outline" 
                onClick={openCamera}
                disabled={isProcessing}
                className="flex items-center gap-2 border-[#E2E8F0]"
              >
                <Camera className="h-4 w-4" />
                Сделать фото
              </Button>
            </div>
          </div>
        ) : (
          /* Отображение выбранного файла */
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF]">
                  {getFileIcon()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-[#0F172A]">{ecgFile.name}</p>
                  <p className="text-xs text-[#475569]">
                    {formatFileSize(ecgFile.size)} • {ecgFile.type || 'Неизвестный тип'}
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={clearFile}
                className="flex-shrink-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            
            {/* Превью для изображений */}
            {ecgFile.type.startsWith('image/') && (
              <div className="mt-3">
                <img
                  src={URL.createObjectURL(ecgFile)}
                  alt="Превью ЭКГ"
                  className="w-full max-h-56 rounded-lg bg-white object-contain"
                  onLoad={(e) => URL.revokeObjectURL((e.target as HTMLImageElement).src)}
                />
              </div>
            )}

            {/* Кнопка для замены файла */}
            <div className="mt-3 flex gap-2 justify-center">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={openGallery}
                className="h-8 border-[#E2E8F0] px-3 text-xs"
              >
                <Image className="h-3 w-3 mr-1" />
                Заменить
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={openCamera}
                className="h-8 border-[#E2E8F0] px-3 text-xs"
              >
                <Camera className="h-3 w-3 mr-1" />
                Новое фото
              </Button>
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-end">
        <Button
          onClick={handleNext}
          disabled={!ecgFile || isProcessing}
          className="rounded-lg bg-[#2563EB] text-white hover:bg-[#1D4ED8]"
        >
          Далее
        </Button>
      </div>
      </CardContent>
    </Card>
  );
};

export default StepOne;
