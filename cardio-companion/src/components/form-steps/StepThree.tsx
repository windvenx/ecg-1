import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface StepThreeProps {
  patientData: any;
  setPatientData: (data: any) => void;
  onNext: () => void;
  onBack: () => void;
}

const complaints = [
  "Боль в груди",
  "Одышка",
  "Учащённое сердцебиение",
  "Головокружение",
  "Обмороки",
  "Отёки",
  "Слабость",
  "Другое",
];

const StepThree = ({ patientData, setPatientData, onNext, onBack }: StepThreeProps) => {
  const toggleComplaint = (complaint: string) => {
    const current = patientData.complaints || [];
    if (current.includes(complaint)) {
      setPatientData({
        ...patientData,
        complaints: current.filter((c: string) => c !== complaint),
      });
    } else {
      setPatientData({
        ...patientData,
        complaints: [...current, complaint],
      });
    }
  };

  return (
    <Card className="rounded-2xl border border-[#E2E8F0] shadow-sm">
      <CardHeader className="space-y-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold text-[#0F172A]">Шаг 3 из 4</CardTitle>
          <span className="text-xs font-medium text-[#475569]">Симптомы</span>
        </div>
        <div className="h-2 w-full rounded-full bg-[#E2E8F0]">
          <div className="h-2 w-3/4 rounded-full bg-[#2563EB]" />
        </div>
      </CardHeader>
      <CardContent className="space-y-6 p-8">
        <div className="space-y-4">
          <Label className="text-base text-[#0F172A]">Текущие жалобы</Label>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {complaints.map((complaint) => (
              <div
                key={complaint}
                className="flex items-center space-x-2 rounded-xl border border-[#E2E8F0] bg-white px-3 py-2"
              >
                <Checkbox
                  id={complaint}
                  checked={(patientData.complaints || []).includes(complaint)}
                  onCheckedChange={() => toggleComplaint(complaint)}
                />
                <Label htmlFor={complaint} className="cursor-pointer text-sm font-normal text-[#475569]">
                  {complaint}
                </Label>
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="complaintsDetails">Подробное описание жалоб (необязательно)</Label>
          <Textarea
            id="complaintsDetails"
            placeholder="Опишите ваши симптомы более подробно..."
            value={patientData.complaintsDetails}
            onChange={(e) => setPatientData({ ...patientData, complaintsDetails: e.target.value })}
            rows={4}
            className="border-[#E2E8F0]"
          />
        </div>
        <div className="flex justify-between">
          <Button variant="outline" onClick={onBack} className="rounded-lg border-[#E2E8F0]">
            Назад
          </Button>
          <Button onClick={onNext} className="rounded-lg bg-[#2563EB] text-white hover:bg-[#1D4ED8]">
            Далее
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default StepThree;
