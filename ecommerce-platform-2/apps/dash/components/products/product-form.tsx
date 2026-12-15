"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useForm } from "react-hook-form";
import {
  ChevronLeft,
  Save,
  X,
  Image as ImageIcon,
  Type,
  Tag,
  DollarSign,
  Package,
  Settings,
  AlignLeft,
  FileText,
  Plus
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ImageUpload } from "@/components/ui/image-upload";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { RichTextEditor } from "@/components/ui/rich-text-editor";


import { GalleryManager } from "@/components/ui/gallery-manager";


import { useProduct, useCreateProduct, useUpdateProduct } from "@/hooks/use-products";
import { useCategories } from "@/hooks/use-categories";

interface ProductFormProps {
  mode: "add" | "edit";
  productId?: string;
}

export function ProductForm({ mode, productId }: ProductFormProps) {
  const router = useRouter();

  const { data: product, isLoading: isLoadingProduct } = useProduct(productId || "");
  const { data: categoriesData, isLoading: isLoadingCategories } = useCategories({ limit: 100 });
  const categories = categoriesData?.data || [];

  const createMutation = useCreateProduct();
  const updateMutation = useUpdateProduct(parseInt(productId || "0"));

  const formValues = useMemo(() => {
    if (mode === "edit" && product && categories.length > 0) {
      return {
        name: product.name,
        slug: product.slug,
        price: product.price.toString(),
        salePrice: product.salePrice?.toString() || "",
        stock: product.stock.toString(),
        categoryId: product.categoryId.toString(),
        imageUrl: product.imageUrl,
        galleryUrls: product.galleryUrls || [],
        isFeatured: !!product.isFeatured,
        isActive: !!product.isActive,
        shortDescription: product.shortDescription,
        longDescription: product.longDescription
      };
    }
    return undefined;
  }, [product, categories.length, mode]);

  const { register, handleSubmit, setValue, watch, getValues, formState: { errors } } = useForm({
    values: formValues,
    resetOptions: {
      keepDirtyValues: true, // Quan trọng: Giữ lại những gì người dùng đang nhập
    },
    defaultValues: {
      name: "",
      slug: "",
      price: "",
      salePrice: "",
      stock: "",
      categoryId: "",
      imageUrl: "",
      galleryUrls: [] as string[],
      isFeatured: false,
      isActive: mode === "add",
      shortDescription: "",
      longDescription: ""
    }
  });

  useEffect(() => {
    register("imageUrl", { required: "Vui lòng tải lên ảnh đại diện sản phẩm" });
  }, [register]);

  const imageUrl = watch("imageUrl");
  const galleryUrls = watch("galleryUrls");
  const isActive = watch("isActive");
  const isFeatured = watch("isFeatured");

  const onSubmit = async (data: {
    name: string;
    slug?: string;
    price: string;
    salePrice?: string;
    stock: string;
    categoryId: string;
    imageUrl: string;
    galleryUrls?: string[];
    isFeatured: boolean;
    isActive: boolean;
    shortDescription?: string;
    longDescription?: string;
  }) => {
    const parsedPrice = parseFloat(data.price);
    const parsedSalePrice = data.salePrice ? parseFloat(data.salePrice) : null;
    const payload = {
      ...data,
      price: parsedPrice,
      salePrice: parsedSalePrice && parsedSalePrice > 0 ? parsedSalePrice : null,
      stock: parseInt(data.stock, 10),
      categoryId: parseInt(data.categoryId, 10),
      galleryUrls: data.galleryUrls || []
    };

    if (mode === "add") {
      createMutation.mutate(payload, {
        onSuccess: () => router.push("/products")
      });
    } else {
      updateMutation.mutate(payload, {
        onSuccess: () => router.push("/products")
      });
    }
  };

  // Đợi cả 2 dữ liệu quan trọng trước khi hiện Form ở chế độ sửa
  if (mode === "edit" && (isLoadingProduct || isLoadingCategories)) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white rounded-[24px] border border-[#F1F4F9]">
        <div className="w-12 h-12 border-4 border-[#4880FF] border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-gray-500 font-bold">Đang chuẩn bị dữ liệu sản phẩm...</p>
      </div>
    );
  }

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 pb-16">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Main Info - Left Column (2/3) */}
        <div className="lg:col-span-2 space-y-5">

          {/* Basic Information */}
          <Section icon={Type} title="Thông tin cơ bản">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-[#202224]">Tên sản phẩm</label>
                <Input
                  {...register("name", { required: "Vui lòng nhập tên sản phẩm" })}
                  placeholder="VD: Apple Watch Series 4"
                />
                {errors.name && <p className="text-xs text-red-500 font-semibold">{errors.name.message as string}</p>}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-[#202224]">Slug (Đường dẫn)</label>
                <Input
                  {...register("slug")}
                  placeholder="Để trống để tự động tạo"
                />
              </div>
              <div className="md:col-span-2 space-y-2">
                <label className="text-sm font-bold text-[#202224]">Chuyên mục</label>
                <select
                  {...register("categoryId", { required: "Vui lòng chọn chuyên mục" })}
                  className="flex h-10 w-full rounded-xl border border-[#D5D5D5] bg-white px-3.5 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#4880FF] appearance-none"
                >
                  <option value="">Chọn chuyên mục</option>
                  {categories.map((cat: any) => (
                    <option key={cat.id} value={cat.id.toString()}>{cat.name}</option>
                  ))}
                </select>
                {errors.categoryId && <p className="text-xs text-red-500 font-semibold">{errors.categoryId.message as string}</p>}
              </div>
            </div>
          </Section>

          {/* Pricing & Inventory */}
          <Section icon={DollarSign} title="Giá & Kho hàng">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-[#202224]">Giá gốc (VNĐ)</label>
                <Input
                  type="number"
                  {...register("price", {
                    required: "Vui lòng nhập giá",
                    validate: (v) => parseFloat(v) >= 0 || "Giá gốc không được âm",
                  })}
                  placeholder="0"
                />
                {errors.price && <p className="text-xs text-red-500 font-semibold">{errors.price.message as string}</p>}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-[#202224]">Giá khuyến mãi (VNĐ)</label>
                <Input
                  type="number"
                  {...register("salePrice", {
                    validate: (val) => {
                      if (!val) return true;
                      const sale = parseFloat(val);
                      const base = parseFloat(getValues("price"));
                      if (isNaN(sale) || sale < 0) return "Giá khuyến mãi không hợp lệ";
                      if (sale > 0 && !isNaN(base) && sale >= base) {
                        return "Giá khuyến mãi phải nhỏ hơn giá gốc";
                      }
                      return true;
                    },
                  })}
                  placeholder="0"
                />
                {errors.salePrice && <p className="text-xs text-red-500 font-semibold">{errors.salePrice.message as string}</p>}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-[#202224]">Số lượng tồn kho</label>
                <Input
                  type="number"
                  {...register("stock", {
                    required: "Vui lòng nhập số lượng",
                    validate: (v) => parseInt(v, 10) >= 0 || "Số lượng tồn kho không được âm",
                  })}
                  placeholder="0"
                />
                {errors.stock && <p className="text-xs text-red-500 font-semibold">{errors.stock.message as string}</p>}
              </div>
            </div>
          </Section>


          {/* Descriptions */}
          <Section icon={AlignLeft} title="Mô tả sản phẩm">
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-[#202224]">Mô tả ngắn</label>
                <RichTextEditor
                  value={watch("shortDescription")}
                  onChange={(val) =>
                    setValue("shortDescription", val, { shouldDirty: true, shouldValidate: true })
                  }
                  className="min-h-[100px]"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-[#202224]">Mô tả chi tiết</label>
                <RichTextEditor
                  value={watch("longDescription")}
                  onChange={(val) =>
                    setValue("longDescription", val, { shouldDirty: true, shouldValidate: true })
                  }
                  className="min-h-[250px]"
                />
              </div>
            </div>
          </Section>


        </div>

        {/* Sidebar - Right Column (1/3) */}
        <div className="space-y-5">

          {/* Status & Featured */}
          <Section icon={Settings} title="Thiết lập">
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-2xl bg-[#F5F6FA] border border-[#E0E0E0]">
                <div className="space-y-0.5">
                  <p className="text-sm font-bold text-[#202224]">Trạng thái kích hoạt</p>
                  <p className="text-xs text-gray-500 font-semibold">Cho phép sản phẩm hiển thị</p>
                </div>
                <input
                  type="checkbox"
                  {...register("isActive")}
                  checked={!!isActive}
                  className="w-10 h-6 accent-[#4880FF] cursor-pointer"
                />
              </div>
              <div className="flex items-center justify-between p-4 rounded-2xl bg-[#F5F6FA] border border-[#E0E0E0]">
                <div className="space-y-0.5">
                  <p className="text-sm font-bold text-[#202224]">Sản phẩm nổi bật</p>
                  <p className="text-xs text-gray-500 font-semibold">Gắn tag HOT và lên trang chủ</p>
                </div>
                <input
                  type="checkbox"
                  {...register("isFeatured")}
                  checked={!!isFeatured}
                  className="w-10 h-6 accent-orange-600 cursor-pointer"
                />
              </div>
            </div>
          </Section>

          {/* Media */}
          <Section icon={ImageIcon} title="Hình ảnh sản phẩm">
            <div className="space-y-6">
              <div>
                <ImageUpload
                  label="Ảnh đại diện chính *"
                  value={imageUrl}
                  onChange={(url) =>
                    setValue("imageUrl", url, { shouldDirty: true, shouldValidate: true })
                  }
                />
                {errors.imageUrl && (
                  <p className="text-xs text-red-500 font-semibold mt-1">{errors.imageUrl.message as string}</p>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-[#202224]">Bộ sưu tập ảnh (Gallery)</label>
                <GalleryManager
                  value={galleryUrls}
                  onChange={(urls) => setValue("galleryUrls", urls, { shouldDirty: true, shouldValidate: true })}
                />
              </div>
            </div>
          </Section>

        </div>
      </div>

      {/* Form Actions Footer */}
      <div className="fixed bottom-0 left-0 lg:left-[240px] right-0 bg-white/80 backdrop-blur-md border-t border-[#E0E0E0] p-4 z-50">
        <div className="max-w-[1400px] mx-auto flex items-center justify-between gap-4">
          <Link href="/products">
            <Button variant="outline" type="button" className="gap-2">
              <ChevronLeft className="w-4 h-4" />
              Hủy bỏ
            </Button>
          </Link>
          <Button type="submit" className="gap-2 px-8" disabled={isSubmitting}>
            {isSubmitting ? <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Save className="w-5 h-5" />}
            {mode === "add" ? "Tạo sản phẩm" : "Lưu thay đổi"}
          </Button>
        </div>
      </div>
    </form>
  );
}

function Section({ icon: Icon, title, children }: { icon: any, title: string, children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl border border-[#F1F4F9] shadow-sm overflow-hidden">
      <div className="px-5 py-3.5 border-b border-[#F1F4F9] flex items-center gap-2.5 bg-[#F9F9FB]/50">
        <div className="p-1.5 bg-white rounded-lg border border-[#E0E0E0] shadow-sm">
          <Icon className="w-4 h-4 text-[#4880FF]" />
        </div>
        <h2 className="text-base font-extrabold text-[#202224] tracking-tight">{title}</h2>
      </div>
      <div className="p-5">
        {children}
      </div>
    </div>
  );
}
