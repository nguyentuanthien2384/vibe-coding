"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { SettingsHeader } from "./settings-header";
import { SettingsTabs, SettingsTab } from "./settings-tabs";
import { GeneralSettingsForm } from "./general-settings-form";
import { BannerSettingsForm } from "./banner-settings-form";
import { NavigationSettingsForm } from "./navigation-settings-form";
import { ContactSettingsForm } from "./contact-settings-form";
import { SMTPSettingsForm } from "./smtp-settings-form";
import { PointsSettingsForm } from "./points-settings-form";
import { PaymentSettingsForm } from "./payment-settings-form";
import { toast } from "sonner";

export const SettingsClient = () => {
  const { checkPermission, isLoading } = useAuth();
  const [activeTab, setActiveTab] = useState<SettingsTab>("general");
  
  const isInitialized = useRef(false);

  // Set initial tab based on permissions - ONLY ONCE on mount/load
  useEffect(() => {
    if (!isLoading && !isInitialized.current) {
      const allTabs: { id: SettingsTab; permission: string }[] = [
        { id: "general", permission: 'MANAGE_GENERAL_SETTINGS' },
        { id: "banners", permission: 'MANAGE_BANNERS' },
        { id: "navigation", permission: 'MANAGE_NAVIGATION' },
        { id: "seo", permission: 'MANAGE_SEO' },
        { id: "smtp", permission: 'MANAGE_SMTP' },
        { id: "points", permission: 'MANAGE_POINTS' },
        { id: "payment", permission: 'MANAGE_PAYMENT_SETTINGS' },
      ];

      const firstAvailableTab = allTabs.find(tab => 
        checkPermission(tab.permission) || checkPermission('MANAGE_SETTINGS')
      );

      if (firstAvailableTab) {
        setActiveTab(firstAvailableTab.id);
        isInitialized.current = true;
      }
    }
  }, [isLoading, checkPermission]);

  const [isSaving, setIsSaving] = useState(false);
  const saveHandlerRef = useRef<() => Promise<void>>(null);

  const registerSave = useCallback((fn: () => Promise<void>) => {
    saveHandlerRef.current = fn;
  }, []);

  const handleSave = async () => {
    if (!saveHandlerRef.current) {
      toast.info("Chức năng lưu cho phần này đang được phát triển");
      return;
    }

    try {
      setIsSaving(true);
      await saveHandlerRef.current();
    } catch (error) {
      // Error handled inside the form
    } finally {
      setIsSaving(false);
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case "general":
        return <GeneralSettingsForm registerSave={registerSave} />;
      case "banners":
        return <BannerSettingsForm registerSave={registerSave} />;
      case "navigation":
        return <NavigationSettingsForm registerSave={registerSave} />;
      case "seo":
        return <ContactSettingsForm registerSave={registerSave} />;
      case "smtp":
        return <SMTPSettingsForm registerSave={registerSave} />;
      case "points":
        return <PointsSettingsForm registerSave={registerSave} />;
      case "payment":
        return <PaymentSettingsForm registerSave={registerSave} />;
      default:
        return <GeneralSettingsForm />;
    }
  };

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <SettingsHeader onSave={handleSave} isSaving={isSaving} />
      
      <SettingsTabs 
        activeTab={activeTab} 
        onChange={setActiveTab} 
      />

      <div className="mt-8">
        {renderContent()}
      </div>
    </div>
  );
};
