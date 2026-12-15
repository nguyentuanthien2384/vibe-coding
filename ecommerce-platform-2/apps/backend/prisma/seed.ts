import { PrismaClient, Prisma, CouponType, UserRole, BannerPosition } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🚀 Seeding Database with Full Product Info...');

  // 1. Create Banners
  await prisma.banner.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      title: 'Khuyến mãi Khủng 2026',
      subtitle: 'Giảm giá cực mạnh lên đến 50% cho tất cả thiết bị điện tử.',
      imageUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=1200&auto=format&fit=crop',
      linkUrl: '/products',
      position: 'HOME_HERO',
      isActive: true,
    },
  });

  await prisma.banner.upsert({
    where: { id: 2 },
    update: {},
    create: {
      id: 2,
      title: 'Góc Làm Việc Trong Mơ',
      subtitle: 'Combo bàn phím, chuột và tai nghe cho Pro Dev.',
      imageUrl: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=1200&auto=format&fit=crop',
      linkUrl: '/products',
      position: BannerPosition.HOME_HERO,
      isActive: true,
      sortOrder: 1,
    },
  });

  await prisma.banner.upsert({
    where: { id: 3 },
    update: {},
    create: {
      id: 3,
      title: 'Ưu Đãi Công Nghệ Tháng Mới',
      subtitle: 'Khám phá hàng trăm sản phẩm chính hãng giá tốt mỗi ngày.',
      imageUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=1200&auto=format&fit=crop',
      linkUrl: '/products',
      position: BannerPosition.PRODUCT_LIST_TOP,
      isActive: true,
      sortOrder: 0,
    },
  });

  // 2. Create Categories
  const catDienTu = await prisma.category.upsert({
    where: { slug: 'dien-tu' },
    update: {},
    create: {
      name: 'Điện Tử',
      slug: 'dien-tu',
      iconUrl: 'https://cdn-icons-png.flaticon.com/512/3659/3659899.png',
      isActive: true,
    },
  });

  const catThoiTrang = await prisma.category.upsert({
    where: { slug: 'thoi-trang' },
    update: {},
    create: {
      name: 'Thời Trang',
      slug: 'thoi-trang',
      iconUrl: 'https://cdn-icons-png.flaticon.com/512/3159/3159620.png',
      isActive: true,
    },
  });

  // 3. Create Products with Full Info
  const productsData = [
    {
      name: 'Bàn phím cơ Vibe Coding Pro (Mechanical Keyboard)',
      slug: 'ban-phim-co-vibe-coding-pro',
      price: new Prisma.Decimal(2500000),
      salePrice: new Prisma.Decimal(1990000),
      stock: 50,
      imageUrl: 'https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?q=80&w=800&auto=format&fit=crop',
      galleryUrls: [
        'https://images.unsplash.com/photo-1595225476474-87563907a212?q=80&w=800&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1587829741301-dc798b83add3?q=80&w=800&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1541140134513-85a161dc4a00?q=80&w=800&auto=format&fit=crop'
      ],
      shortDescription: 'Trải nghiệm gõ phím cực đỉnh với Switch cơ học Blue/Red tùy chọn. Led RGB 16.8 triệu màu.',
      longDescription: `Bàn phím cơ Vibe Coding Pro được thiết kế dành riêng cho các lập trình viên và game thủ chuyên nghiệp.
      - Switch cơ học độ bền 50 triệu lần nhấn.
      - Keycap PBT Double-shot không phai màu theo thời gian.
      - Thiết kế Tenkeyless gọn gàng, tiết kiệm diện tích bàn làm việc.
      - Kết nối USB-C tháo rời tiện lợi.
      - Hỗ trợ NKRO (N-Key Rollover) gõ nhiều phím cùng lúc không bị kẹt.`,
      categoryId: catDienTu.id,
      isFeatured: true,
      salesCount: 15,
      isActive: true,
    },
    {
      name: 'Chuột Gaming Vibe Master S1',
      slug: 'chuot-khong-day-vibe-master',
      price: new Prisma.Decimal(1200000),
      salePrice: new Prisma.Decimal(890000),
      stock: 30,
      imageUrl: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?q=80&w=800&auto=format&fit=crop',
      galleryUrls: [
        'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?q=80&w=800&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1563297007-0686b7003af7?q=80&w=800&auto=format&fit=crop'
      ],
      shortDescription: 'Cảm biến quang học 16.000 DPI siêu chính xác. Trọng lượng siêu nhẹ chỉ 65g.',
      longDescription: `Vibe Master S1 là vũ khí tối thượng giúp bạn làm chủ mọi cuộc chơi.
      - Mắt đọc Pixart 3389 cao cấp nhất.
      - Feet chuột bằng 100% PTFE nguyên chất giúp lướt êm trên mọi bề mặt.
      - Phần mềm tùy chỉnh Macro và hiệu ứng LED.
      - Nút nhấn Omron độ bền 20 triệu click.`,
      categoryId: catDienTu.id,
      salesCount: 25,
      isActive: true,
    },
    {
      name: 'Áo Hoodie "Commit Or Die" - Limited Edition',
      slug: 'ao-hoodie-dev-lanh-lung',
      price: new Prisma.Decimal(650000),
      salePrice: new Prisma.Decimal(550000),
      stock: 100,
      imageUrl: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=800&auto=format&fit=crop',
      galleryUrls: [
        'https://images.unsplash.com/photo-1578587018452-892bacefd3f2?q=80&w=800&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?q=80&w=800&auto=format&fit=crop'
      ],
      shortDescription: 'Chất liệu nỉ bông cao cấp, giữ ấm cực tốt. In hình sắc nét không bong tróc.',
      longDescription: `Chiếc Hoodie không thể thiếu cho những đêm cày deadline.
      - Vải Cotton 100% định lượng 350gsm dày dặn.
      - Form Oversize hiện đại, phù hợp cả nam và nữ.
      - Thiết kế in lụa thủ công tinh xảo phía sau lưng.
      - Có túi trước bụng rộng rãi để điện thoại và ví.`,
      categoryId: catThoiTrang.id,
      isFeatured: true,
      salesCount: 42,
      isActive: true,
    },
    {
      name: 'Tai nghe Sony WH-1000XM5 (Chống ồn chủ động)',
      slug: 'tai-nghe-sony-wh-1000xm5',
      price: new Prisma.Decimal(8490000),
      salePrice: new Prisma.Decimal(7290000),
      stock: 15,
      imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=800&auto=format&fit=crop',
      galleryUrls: [
        'https://images.unsplash.com/photo-1546435770-a3e426bf472b?q=80&w=800&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1484704849700-f032a568e944?q=80&w=800&auto=format&fit=crop'
      ],
      shortDescription: 'Đỉnh cao chống ồn thế giới. Chất âm Hi-Res Audio cực kỳ trung thực.',
      longDescription: `Trải nghiệm âm nhạc không giới hạn với Sony WH-1000XM5.
      - Công nghệ chống ồn với 8 micro và chip xử lý V1/QN1.
      - Thời lượng pin lên đến 30 giờ sử dụng liên tục.
      - Hỗ trợ sạc nhanh: 3 phút sạc cho 3 giờ nghe nhạc.
      - Tính năng Speak-to-chat tự động dừng nhạc khi bạn nói chuyện.
      - Thiết kế siêu nhẹ, đệm tai da mềm mại mang lại cảm giác thoải mái cả ngày.`,
      categoryId: catDienTu.id,
      salesCount: 10,
      isActive: true,
    }
  ];

  for (const p of productsData) {
    const { galleryUrls, ...baseData } = p;
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        ...baseData,
        galleryUrls: galleryUrls as Prisma.InputJsonValue,
      },
      create: {
        ...baseData,
        galleryUrls: galleryUrls as Prisma.InputJsonValue,
      },
    });
    console.log(`✅ Product seeded: ${p.name}`);
  }

  // 4. Create Shipping Methods
  const shippingMethods = [
    { id: 1, name: 'Giao hàng tiêu chuẩn', price: new Prisma.Decimal(30000), estimatedDays: '3-5 ngày' },
    { id: 2, name: 'Giao hàng nhanh', price: new Prisma.Decimal(50000), estimatedDays: '1-2 ngày' },
    { id: 3, name: 'Hỏa tốc (Nội thành)', price: new Prisma.Decimal(100000), estimatedDays: '2-4 giờ' },
  ];

  for (const sm of shippingMethods) {
    const { id, ...smData } = sm;
    await prisma.shippingMethod.upsert({
      where: { id },
      update: smData,
      create: sm,
    });
  }
  console.log('✅ Shipping methods seeded');

  // 4b. Seed Default Settings & Points Config
  const defaultSettings: Array<{ key: string; group: string; value: Prisma.InputJsonValue }> = [
    { key: 'site_name', group: 'general', value: 'TechBite' },
    { key: 'site_description', group: 'general', value: 'Nền tảng mua sắm thiết bị công nghệ & phụ kiện chính hãng' },
    { key: 'site_logo', group: 'general', value: '' },
    { key: 'site_favicon', group: 'general', value: '' },
    { key: 'copyright_text', group: 'general', value: '© 2026 TechBite. All rights reserved.' },
    {
      key: 'header_menu',
      group: 'navigation',
      value: [
        { id: 'home', label: 'Trang chủ', url: '/' },
        { id: 'products', label: 'Sản phẩm', url: '/products' },
        { id: 'blog', label: 'Bài viết', url: '/blog' },
      ],
    },
    {
      key: 'footer_menu',
      group: 'navigation',
      value: [
        { id: 'f-products', label: 'Sản phẩm', url: '/products' },
        { id: 'f-blog', label: 'Tin tức & Blog', url: '/blog' },
        { id: 'f-orders', label: 'Tra cứu đơn hàng', url: '/profile/orders' },
      ],
    },
    { key: 'hotline', group: 'info_seo', value: '1900 1234' },
    { key: 'email', group: 'info_seo', value: 'support@techbite.vn' },
    { key: 'address', group: 'info_seo', value: '123 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh' },
    { key: 'meta_title', group: 'info_seo', value: 'TechBite - Cửa hàng công nghệ chính hãng' },
    { key: 'meta_description', group: 'info_seo', value: 'Mua sắm laptop, bàn phím cơ, chuột gaming và phụ kiện công nghệ cao cấp.' },
  ];

  for (const setting of defaultSettings) {
    await prisma.setting.upsert({
      where: { key: setting.key },
      update: {},
      create: setting,
    });
  }

  await prisma.pointsConfig.upsert({
    where: { id: 'system_config' },
    update: {},
    create: {
      id: 'system_config',
      earnRate: new Prisma.Decimal(0.1),
      exchangeRate: new Prisma.Decimal(10),
      maxUsagePercentage: new Prisma.Decimal(0.5),
    },
  });
  console.log('✅ Settings & Points config seeded');

  // 5. Create Coupons
  const coupons = [
    {
      code: 'VIBE2026',
      type: CouponType.PERCENTAGE,
      value: new Prisma.Decimal(10),
      minOrderAmount: new Prisma.Decimal(500000),
      maxDiscount: new Prisma.Decimal(100000),
      startDate: new Date('2026-01-01'),
      endDate: new Date('2026-12-31'),
      usageLimit: 100,
    },
    {
      code: 'TECHBITE50',
      type: CouponType.FIXED,
      value: new Prisma.Decimal(50000),
      minOrderAmount: new Prisma.Decimal(200000),
      startDate: new Date('2026-01-01'),
      endDate: new Date('2026-12-31'),
      usageLimit: 50,
    },
  ];

  for (const cp of coupons) {
    await prisma.coupon.upsert({
      where: { code: cp.code },
      update: cp,
      create: cp,
    });
  }
  console.log('✅ Coupons seeded');

  // --- BLOG SEEDING ---
  console.log('📝 Seeding Blog Data...');
  
  // 0. Seed Default Roles & Admin User
  const superAdminRole = await prisma.role.upsert({
    where: { name: 'Super Admin' },
    update: {},
    create: {
      name: 'Super Admin',
      description: 'Toàn quyền quản trị hệ thống',
      permissions: ['ALL'],
      isSystem: true,
    },
  });

  await prisma.role.upsert({
    where: { name: 'Nhân viên vận hành' },
    update: {},
    create: {
      name: 'Nhân viên vận hành',
      description: 'Quản lý đơn hàng, sản phẩm và khách hàng',
      permissions: [
        'VIEW_ORDERS',
        'UPDATE_ORDER_STATUS',
        'MANAGE_PAYMENTS',
        'VIEW_PRODUCTS',
        'MANAGE_PRODUCTS',
        'VIEW_CATEGORIES',
        'VIEW_CUSTOMERS',
      ],
      isSystem: false,
    },
  });

  await prisma.role.upsert({
    where: { name: 'Biên tập viên' },
    update: {},
    create: {
      name: 'Biên tập viên',
      description: 'Quản lý bài viết và nội dung',
      permissions: ['VIEW_POSTS', 'MANAGE_POSTS', 'MANAGE_BANNERS'],
      isSystem: false,
    },
  });

  let adminUser = await prisma.user.findFirst({
    where: { role: UserRole.ADMIN },
  });

  if (!adminUser) {
    const adminPasswordHash = await bcrypt.hash('Admin@123', 12);
    adminUser = await prisma.user.create({
      data: {
        email: 'admin@ecommerce.com',
        fullName: 'System Admin',
        password: adminPasswordHash,
        role: UserRole.ADMIN,
        roleId: superAdminRole.id,
      },
    });
  } else if (!adminUser.roleId) {
    adminUser = await prisma.user.update({
      where: { id: adminUser.id },
      data: { roleId: superAdminRole.id },
    });
  }


  // Blog Categories
  const catTech = await prisma.category.upsert({
    where: { slug: 'technology' },
    update: {},
    create: { name: 'Technology', slug: 'technology', isActive: true },
  });

  const catLifestyle = await prisma.category.upsert({
    where: { slug: 'lifestyle' },
    update: {},
    create: { name: 'Lifestyle', slug: 'lifestyle', isActive: true },
  });

  const catBusiness = await prisma.category.upsert({
    where: { slug: 'business' },
    update: {},
    create: { name: 'Business', slug: 'business', isActive: true },
  });

  // Tags
  const tagTrends = await prisma.tag.upsert({
    where: { slug: 'trends' },
    update: {},
    create: { name: 'Trends', slug: 'trends' },
  });

  const tagTech = await prisma.tag.upsert({
    where: { slug: 'tech' },
    update: {},
    create: { name: 'Tech', slug: 'tech' },
  });

  // Posts
  const postData = [
    {
      title: 'The Future of E-commerce in 2026',
      slug: 'future-of-ecommerce-2026',
      thumbnail: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1200&q=80',
      content: {
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [{ type: 'text', text: 'The landscape of online shopping is evolving at an unprecedented pace. By 2026, we are seeing massive shifts in how consumers interact with digital storefronts.' }]
          },
          {
            type: 'heading',
            attrs: { level: 2 },
            content: [{ type: 'text', text: '1. AI-Driven Personalization' }]
          },
          {
            type: 'paragraph',
            content: [{ type: 'text', text: 'Artificial Intelligence is no longer just recommending products based on past purchases. It is predicting what you need before you even know it.' }]
          }
        ]
      } as Prisma.InputJsonValue,
      isPublished: true,
      publishedAt: new Date(),
      categoryId: catBusiness.id,
      authorId: adminUser.id,
      tags: [tagTrends.id, tagTech.id]
    },
    {
      title: 'How to Build a Minimalist Wardrobe',
      slug: 'build-minimalist-wardrobe',
      thumbnail: 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=1200&q=80',
      content: {
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [{ type: 'text', text: 'A comprehensive guide to curating a timeless collection of essential clothing items that will simplify your life and elevate your style.' }]
          }
        ]
      } as Prisma.InputJsonValue,
      isPublished: true,
      publishedAt: new Date(),
      categoryId: catLifestyle.id,
      authorId: adminUser.id,
      tags: [tagTrends.id]
    }
  ];

  for (const p of postData) {
    const { tags, ...basePost } = p;
    const post = await prisma.post.upsert({
      where: { slug: p.slug },
      update: basePost,
      create: basePost,
    });

    // Connect tags
    await prisma.postTag.deleteMany({ where: { postId: post.id } });
    for (const tagId of tags) {
      await prisma.postTag.create({
        data: {
          postId: post.id,
          tagId: tagId,
        }
      });
    }
  }
  console.log('✅ Blog data seeded');

  console.log('✨ Seeding Completed Successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
