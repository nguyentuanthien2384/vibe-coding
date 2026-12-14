'use client';

import dynamic from 'next/dynamic';
import { SettingsTab, SystemSettingsPayload, EmailSettings, PointsConfig } from '../types/settings.types';
import GeneralSettingsForm from './forms/general-settings-form';

const SettingsTabFallback = () => (
  <div className="bg-white rounded-3xl border border-gray-100 p-8 space-y-5 animate-pulse min-h-[380px]">
    <div className="h-6 w-48 rounded-lg bg-slate-200/80" />
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="h-12 rounded-xl bg-slate-100" />
      <div className="h-12 rounded-xl bg-slate-100" />
    </div>
    <div className="h-24 rounded-xl bg-slate-100" />
    <div className="h-24 rounded-xl bg-slate-100" />
  </div>
);

const PaymentSettingsForm = dynamic(() => import('./forms/payment-settings-form'), {
  loading: SettingsTabFallback,
});
const ShippingSettingsForm = dynamic(() => import('./forms/shipping-settings-form'), {
  loading: SettingsTabFallback,
});
const BannerRepeaterManager = dynamic(() => import('./repeaters/banner-repeater-manager'), {
  loading: SettingsTabFallback,
});
const MenuRepeaterManager = dynamic(() => import('./repeaters/menu-repeater-manager'), {
  loading: SettingsTabFallback,
});
const SeoSocialSettingsForm = dynamic(() => import('./forms/seo-social-settings-form'), {
  loading: SettingsTabFallback,
});
const EmailSettingsForm = dynamic(() => import('./forms/email-settings-form'), {
  loading: SettingsTabFallback,
});
const PointsSettingsForm = dynamic(() => import('./forms/points-settings-form'), {
  loading: SettingsTabFallback,
});

interface SettingsTabContentProps {
  activeTab: SettingsTab;
  data: SystemSettingsPayload;
  onChange: (updated: SystemSettingsPayload) => void;
}

const DEFAULT_EMAIL: EmailSettings = {
  smtpHost: '',
  smtpPort: 587,
  smtpEncryption: 'tls',
  smtpUser: '',
  fromName: '',
  fromEmail: '',
};

const DEFAULT_POINTS_CONFIG: PointsConfig = {
  earnRatePercentage: 1.0,
  redeemRateVnd: 1000,
  minPointsToRedeem: 10,
  maxRedeemPercentage: 100,
  pointsExpiryDays: 0,
  tierMultipliers: {
    BRONZE: 1.0,
    SILVER: 1.1,
    GOLD: 1.25,
    DIAMOND: 1.5,
  },
  tierThresholds: {
    BRONZE: 0,
    SILVER: 2000000,
    GOLD: 5000000,
    DIAMOND: 10000000,
  },
};

const SettingsTabContent = ({ activeTab, data, onChange }: SettingsTabContentProps) => {
  switch (activeTab) {
    case 'general':
      return (
        <GeneralSettingsForm
          data={data.general}
          onChange={(updated) => onChange({ ...data, general: updated })}
        />
      );
    case 'payment':
      return (
        <PaymentSettingsForm
          data={data.payment}
          onChange={(updated) => onChange({ ...data, payment: updated })}
        />
      );
    case 'shipping':
      return (
        <ShippingSettingsForm
          data={data.shipping}
          onChange={(updated) => onChange({ ...data, shipping: updated })}
        />
      );
    case 'banners':
      return (
        <BannerRepeaterManager
          banners={data.banners}
          onChange={(updatedBanners) => onChange({ ...data, banners: updatedBanners })}
        />
      );
    case 'menus':
      return (
        <MenuRepeaterManager
          menus={data.menus}
          onChange={(updatedMenus) => onChange({ ...data, menus: updatedMenus })}
        />
      );
    case 'seo':
      return (
        <SeoSocialSettingsForm
          data={data.seo}
          onChange={(updated) => onChange({ ...data, seo: updated })}
        />
      );
    case 'email':
      return (
        <EmailSettingsForm
          data={data.email ?? DEFAULT_EMAIL}
          onChange={(updated) => onChange({ ...data, email: updated })}
        />
      );
    case 'points':
      return (
        <PointsSettingsForm
          data={data.points ?? DEFAULT_POINTS_CONFIG}
          onChange={(updated) => onChange({ ...data, points: updated })}
        />
      );
    default:
      return null;
  }
};

export default SettingsTabContent;
