import { CategoryClient } from "@/components/categories/category-client";
import { PermissionGuard } from "@/components/auth/permission-guard";
import api from "@/lib/axios";

export const metadata = {
  title: "Quản lý chuyên mục | DashStack",
  description: "Quản lý danh mục sản phẩm của hệ thống",
};

async function getCategories(searchParams: any) {
  try {
    const { data } = await api.get('/categories', { 
      params: { 
        page: searchParams.page || 1,
        limit: 10,
        search: searchParams.search || '',
        isActive: searchParams.isActive
      } 
    });
    return data;
  } catch (error) {
    console.error("Error fetching categories:", error);
    return { data: [], meta: { total: 0, page: 1, limit: 10, totalPages: 0 } };
  }
}

async function getCategoryTree() {
  try {
    const { data } = await api.get('/categories/tree');
    return data.data;
  } catch (error) {
    console.error("Error fetching category tree:", error);
    return [];
  }
}

export default async function CategoryPage(props: { searchParams: Promise<any> }) {
  const searchParams = await props.searchParams;
  
  // Fetch data in parallel on the server
  const [initialCategories, initialTree] = await Promise.all([
    getCategories(searchParams),
    getCategoryTree()
  ]);

  return (
    <PermissionGuard permissions={['VIEW_CATEGORIES', 'MANAGE_CATEGORIES']}>
      <CategoryClient 
        initialCategories={initialCategories} 
        initialTree={initialTree}
        searchParams={searchParams}
      />
    </PermissionGuard>
  );
}
