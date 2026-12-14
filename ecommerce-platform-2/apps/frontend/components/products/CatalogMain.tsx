import React from 'react';

export interface CatalogMainProps {
  children: React.ReactNode;
}

export const CatalogMain = ({ children }: CatalogMainProps) => {
  return (
    <div className="flex-1 flex flex-col min-w-0 pb-16">
      {children}
    </div>
  );
};
