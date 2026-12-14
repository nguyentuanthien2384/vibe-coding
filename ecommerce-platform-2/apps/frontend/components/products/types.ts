export interface FilterSidebarProps {
  isOpen: boolean;
  categories: Array<{ id: string; label: string; docCount: number }>;
  selectedCategories: string[];
  onToggleCategory: (categoryId: string) => void;
  priceRange: { min: number; max: number };
  onChangePriceRange: (range: { min: number; max: number }) => void;
}

export interface CatalogToolbarProps {
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
  sortBy: string;
  onChangeSort: (sortOption: string) => void;
  totalProducts: number;
}
