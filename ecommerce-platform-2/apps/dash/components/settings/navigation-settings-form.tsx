"use client";

import { useEffect, useState } from "react";
import { RepeaterField } from "./repeater-field";
import { Input } from "@/components/ui/input";
import { useSettings, useUpdateSettings } from "@/hooks/use-settings";

interface MenuItem {
  id: string;
  label: string;
  url: string;
}

interface NavigationSettingsFormProps {
  registerSave?: (fn: () => Promise<void>) => void;
}

export const NavigationSettingsForm = ({ registerSave }: NavigationSettingsFormProps) => {
  const { data: settings, isLoading } = useSettings("navigation");
  const { mutateAsync: updateSettings } = useUpdateSettings();

  const [headerMenu, setHeaderMenu] = useState<MenuItem[]>([]);
  const [footerMenu, setFooterMenu] = useState<MenuItem[]>([]);

  useEffect(() => {
    if (settings) {
      setHeaderMenu(settings.header_menu || []);
      setFooterMenu(settings.footer_menu || []);
    }
  }, [settings]);

  useEffect(() => {
    if (registerSave && !isLoading) {
      registerSave(async () => {
        // Validation
        const isHeaderValid = headerMenu.every(item => item.label.trim() && item.url.trim());
        const isFooterValid = footerMenu.every(item => item.label.trim() && item.url.trim());

        if (!isHeaderValid || !isFooterValid) {
          throw new Error("Vui lòng nhập đầy đủ Tên hiển thị và Đường dẫn cho tất cả các mục menu");
        }

        const settingsPayload = [
          { key: "header_menu", value: headerMenu },
          { key: "footer_menu", value: footerMenu },
        ];
        await updateSettings({ group: "navigation", settings: settingsPayload });
      });
    }
  }, [registerSave, isLoading, headerMenu, footerMenu, updateSettings]);

  if (isLoading) {
    return <div className="p-8 text-center">Đang tải cấu hình...</div>;
  }

  const addHeaderItem = () => {
    setHeaderMenu([...headerMenu, { id: Date.now().toString(), label: "", url: "" }]);
  };

  const addFooterItem = () => {
    setFooterMenu([...footerMenu, { id: Date.now().toString(), label: "", url: "" }]);
  };

  return (
    <div className="animate-in fade-in duration-500 max-w-4xl space-y-12">
      {/* Header Menu */}
      <section>
        <div className="mb-6">
          <h3 className="text-xl font-bold text-[#202224]">Cấu hình Menu chính (Header)</h3>
          <p className="text-[#202224] opacity-60 text-sm mt-1">
            Thiết lập các liên kết hiển thị trên thanh điều hướng chính
          </p>
        </div>

        <RepeaterField
          items={headerMenu}
          onAdd={addHeaderItem}
          onRemove={(index) => setHeaderMenu(headerMenu.filter((_, i) => i !== index))}
          onUpdate={(index, data) => {
            const newList = [...headerMenu];
            newList[index] = { ...newList[index], ...data };
            setHeaderMenu(newList);
          }}
          onReorder={setHeaderMenu}
          addButtonText="Thêm Header Item"
          renderItem={(item, index) => (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-[#202224] uppercase opacity-40">Tên hiển thị</label>
                <Input 
                  value={item.label} 
                  onChange={(e) => {
                    const value = e.target.value;
                    setHeaderMenu((prev) =>
                      prev.map((entry, i) => (i === index ? { ...entry, label: value } : entry)),
                    );
                  }}
                  placeholder="VD: Trang chủ" 
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-[#202224] uppercase opacity-40">Đường dẫn</label>
                <Input 
                  value={item.url} 
                  onChange={(e) => {
                    const value = e.target.value;
                    setHeaderMenu((prev) =>
                      prev.map((entry, i) => (i === index ? { ...entry, url: value } : entry)),
                    );
                  }}
                  placeholder="VD: /" 
                />
              </div>
            </div>
          )}
        />
      </section>

      {/* Footer Menu */}
      <section>
        <div className="mb-6">
          <h3 className="text-xl font-bold text-[#202224]">Cấu hình Menu chân trang (Footer)</h3>
          <p className="text-[#202224] opacity-60 text-sm mt-1">
            Thiết lập các liên kết hiển thị ở phần cuối trang
          </p>
        </div>

        <RepeaterField
          items={footerMenu}
          onAdd={addFooterItem}
          onRemove={(index) => setFooterMenu(footerMenu.filter((_, i) => i !== index))}
          onUpdate={(index, data) => {
            const newList = [...footerMenu];
            newList[index] = { ...newList[index], ...data };
            setFooterMenu(newList);
          }}
          onReorder={setFooterMenu}
          addButtonText="Thêm Footer Item"
          renderItem={(item, index) => (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-[#202224] uppercase opacity-40">Tên hiển thị</label>
                <Input 
                  value={item.label} 
                  onChange={(e) => {
                    const value = e.target.value;
                    setFooterMenu((prev) =>
                      prev.map((entry, i) => (i === index ? { ...entry, label: value } : entry)),
                    );
                  }}
                  placeholder="VD: Chính sách bảo mật" 
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-[#202224] uppercase opacity-40">Đường dẫn</label>
                <Input 
                  value={item.url} 
                  onChange={(e) => {
                    const value = e.target.value;
                    setFooterMenu((prev) =>
                      prev.map((entry, i) => (i === index ? { ...entry, url: value } : entry)),
                    );
                  }}
                  placeholder="VD: /privacy" 
                />
              </div>
            </div>
          )}
        />
      </section>
    </div>
  );
};
