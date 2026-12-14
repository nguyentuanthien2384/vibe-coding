export interface CatalogToolbarProps {
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
  sortBy: string;
  onChangeSort: (sortOption: string) => void;
  totalProducts: number;
  currentPage: number;
  itemsPerPage: number;
}
