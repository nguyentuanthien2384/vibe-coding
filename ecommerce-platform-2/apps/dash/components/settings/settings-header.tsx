import { Button } from "@/components/ui/button";
import { Save } from "lucide-react";

interface SettingsHeaderProps {
  onSave?: () => void;
  isSaving?: boolean;
}

export const SettingsHeader = ({ onSave, isSaving }: SettingsHeaderProps) => {
  return (
    <div className="flex items-center justify-between mb-4">
      <div>
        <h1 className="text-2xl font-bold text-[#202224] tracking-tight">
          Cấu hình hệ thống
        </h1>
        <p className="text-[#202224] opacity-60 text-xs md:text-sm mt-0.5">
          Quản lý toàn bộ thiết lập hiển thị và vận hành của website
        </p>
      </div>
      <Button 
        onClick={onSave} 
        disabled={isSaving}
        className="gap-2"
      >
        <Save className="w-4 h-4" />
        {isSaving ? "Đang lưu..." : "Lưu thay đổi"}
      </Button>
    </div>
  );
};
