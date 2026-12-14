import { HeroBanner } from "../components/home/hero-banner";
import { CategoryRail } from "../components/home/category-rail";
import { FeaturedProductsSection } from "../components/home/featured-products";
import { SocialProofBanner } from "../components/home/social-proof-banner";
import { Product } from "../components/home/product-card";
import { getHeroBanners, getCategories, getFeaturedProducts } from "../lib/home";

// Fallback khi banner chưa có trong DB
const FALLBACK_HERO = {
  badgeLabel: "🔥 HOT DEAL • 22h - 2h sáng",
  title: "Nạp Năng Lượng\nCode Phê Hơn",
  subtitle: "Combo Thức Khuya giảm giá 20% — Chỉ dành cho anh em chạy deadline.",
  ctaLabel: "Xem Combo Ngay",
  ctaHref: "/products?tag=combo-deadline",
  imageUrl:
    "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&q=80&w=1400&h=500",
};

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const resolvedParams = await searchParams;
  const activeCategorySlug = resolvedParams?.category || "";

  let bannersRes: Awaited<ReturnType<typeof getHeroBanners>>;
  let categoriesRes: Awaited<ReturnType<typeof getCategories>>;
  let featuredRes: Awaited<ReturnType<typeof getFeaturedProducts>>;

  if (!activeCategorySlug) {
    [bannersRes, categoriesRes, featuredRes] = await Promise.all([
      getHeroBanners(),
      getCategories(),
      getFeaturedProducts(1, 8),
    ]);
  } else {
    [bannersRes, categoriesRes] = await Promise.all([
      getHeroBanners(),
      getCategories(),
    ]);
    const activeCat = categoriesRes.categories.find((c) => c.slug === activeCategorySlug);
    featuredRes = await getFeaturedProducts(1, 8, activeCat?.id);
  }

  const { banners, isError: bannersIsError } = bannersRes;
  const { categories } = categoriesRes;
  const { products, isError: productsIsError } = featuredRes;
  const activeCategory = categories.find((c) => c.slug === activeCategorySlug);

  // Map banner đầu tiên sang HeroBanner props (fallback nếu DB chưa có data hoặc lỗi)
  const firstBanner = banners[0];
  const heroProps = firstBanner && !bannersIsError
    ? {
        badgeLabel: "🔥 HOT DEAL",
        title: firstBanner.title,
        subtitle: firstBanner.subtitle ?? "",
        ctaLabel: "Xem Ngay",
        ctaHref: firstBanner.linkUrl ?? "/products",
        imageUrl: firstBanner.imageUrl,
      }
    : FALLBACK_HERO;

  // Map categories từ API sang format CategoryRail cần
  const categoryRailItems = categories.map((c) => ({
    name: c.name,
    slug: c.slug,
    iconUrl: c.iconUrl ?? "",
  }));

  // Map featured products từ API sang Product type của ProductCard
  const featuredProducts: Product[] = products.map((p) => ({
    id: String(p.id),
    name: p.name,
    price: p.price,
    salePrice: p.salePrice,
    stock: p.stock,
    imageUrl: p.imageUrl,
  }));

  return (
    <main className="max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6">
      {/* Section 1: Hero Banner */}
      <HeroBanner {...heroProps} />

      {/* Section 2: Category Rail */}
      <CategoryRail
        categories={categoryRailItems}
        activeCategorySlug={activeCategorySlug}
      />

      {/* Section 3: Social Proof Banner */}
      <SocialProofBanner
        statNumber="500+"
        message="anh em dev đã nạp năng lượng tại TechBite"
      />

      {/* Section 4: Featured Products */}
      <FeaturedProductsSection
        title={activeCategory ? `Danh Mục: ${activeCategory.name}` : "Món Bán Chạy 🔥"}
        subtitle={
          activeCategory
            ? `Các món ngon thuộc danh mục ${activeCategory.name}`
            : "Top 8 món được anh em dev order nhiều nhất tuần này"
        }
        actionLabel="Xem tất cả"
        actionHref="/products"
        products={featuredProducts}
        isError={productsIsError}
      />
    </main>
  );
}
