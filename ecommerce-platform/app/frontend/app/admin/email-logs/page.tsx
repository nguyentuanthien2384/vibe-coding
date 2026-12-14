import React from 'react';
import { EmailLogPageClient } from '@/components/admin/email-logs/email-log-page-client';

export default function AdminEmailLogsPage() {
  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <EmailLogPageClient />
    </main>
  );
}
