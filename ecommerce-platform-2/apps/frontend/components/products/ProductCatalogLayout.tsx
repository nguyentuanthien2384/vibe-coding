import React from 'react';

export interface ProductCatalogLayoutProps {
  sidebarContent: React.ReactNode;
  mainContent: React.ReactNode;
}

export const ProductCatalogLayout = ({ sidebarContent, mainContent }: ProductCatalogLayoutProps) => {
  return (
    <div className="flex flex-col md:flex-row gap-5 items-start relative max-w-7xl mx-auto px-4 lg:px-6">
      {sidebarContent}
      {mainContent}
    </div>
  );
};
