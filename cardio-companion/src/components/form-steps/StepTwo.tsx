import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface StepTwoProps {
  patientData: any;
  setPatientData: (data: any) => void;
  onNext: () => void;
  onBack: () => void;
}

const StepTwo = ({ patientData, setPatientData, onNext, onBack }: StepTwoProps) => {
  const { toast } = useToast();

  const handleNext = () => {
    if (!patientData.age || !patientData.gender || !patientData.height || !patientData.weight) {
      toast({
        title: "Заполните все поля",
        description: "Пожалуйста, заполните все обязательные поля",
        variant: "destructive",
      });
      return;
    }
    onNext();
  };

  return (
    <Card className="rounded-2xl border border-[#E2E8F0] shadow-sm">
      <CardHeader className="space-y-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold text-[#0F172A]">Шаг 2 из 4</CardTitle>
          <span className="text-xs font-medium text-[#475569]">Данные пациента</span>
        </div>
        <div className="h-2 w-full rounded-full bg-[#E2E8F0]">
          <div className="h-2 w-2/4 rounded-full bg-[#2563EB]" />
        </div>
      </CardHeader>
      <CardContent className="space-y-6 p-8">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="age">Возраст *</Label>
            <Input
              id="age"
              type="number"
              placeholder="35"
              value={patientData.age}
              onChange={(e) => setPatientData({ ...patientData, age: e.target.value })}
              min="1"
              max="120"
              className="border-[#E2E8F0]"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="gender">Пол *</Label>
            <Select
              value={patientData.gender}
              onValueChange={(value) => setPatientData({ ...patientData, gender: value })}
            >
              <SelectTrigger className="border-[#E2E8F0]">
                <SelectValue placeholder="Выберите пол" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="male">Мужской</SelectItem>
                <SelectItem value="female">Женский</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="height">Рост (см) *</Label>
            <Input
              id="height"
              type="number"
              placeholder="175"
              value={patientData.height}
              onChange={(e) => setPatientData({ ...patientData, height: e.target.value })}
              min="50"
              max="250"
              className="border-[#E2E8F0]"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="weight">Вес (кг) *</Label>
            <Input
              id="weight"
              type="number"
              placeholder="70"
              value={patientData.weight}
              onChange={(e) => setPatientData({ ...patientData, weight: e.target.value })}
              min="20"
              max="300"
              className="border-[#E2E8F0]"
            />
          </div>
        </div>
        <div className="flex justify-between">
          <Button variant="outline" onClick={onBack} className="rounded-lg border-[#E2E8F0]">
            Назад
          </Button>
          <Button onClick={handleNext} className="rounded-lg bg-[#2563EB] text-white hover:bg-[#1D4ED8]">
            Далее
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default StepTwo;
