import React from 'react';

export interface ProductCatalogLayoutProps {
  sidebarContent: React.ReactNode;
  mainContent: React.ReactNode;
}

export const ProductCatalogLayout = ({ sidebarContent, mainContent }: ProductCatalogLayoutProps) => {
  return (
    <div className="flex flex-col md:flex-row gap-8 items-start relative max-w-[1440px] mx-auto px-4 md:px-8">
      {sidebarContent}
      {mainContent}
    </div>
  );
};
