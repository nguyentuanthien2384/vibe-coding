import { NextRequest, NextResponse } from "next/server";

const ALLOWED_QR_HOSTS = new Set([
  "img.vietqr.io",
  "api.vietqr.io",
  "api.qrserver.com",
  "quickchart.io",
]);

function isAllowedQrUrl(rawUrl: string): URL | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:") return null;
    if (!ALLOWED_QR_HOSTS.has(parsed.hostname.toLowerCase())) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const imageUrl = searchParams.get("url");
  const rawFilename = searchParams.get("filename") || "VietQR-Code.png";
  const safeFilename = rawFilename.replace(/[^a-zA-Z0-9._-]/g, "-");

  if (!imageUrl) {
    return NextResponse.json(
      { error: "Thiếu tham số URL hình ảnh" },
      { status: 400 }
    );
  }

  const parsedUrl = isAllowedQrUrl(imageUrl);
  if (!parsedUrl) {
    return NextResponse.json(
      { error: "URL mã QR không hợp lệ hoặc không thuộc nhà cung cấp được phép" },
      { status: 400 }
    );
  }

  try {
    const res = await fetch(parsedUrl.toString(), { redirect: "error" });
    if (!res.ok) {
      return NextResponse.json(
        { error: "Không thể lấy ảnh QR từ server nguồn" },
        { status: 502 }
      );
    }

    const contentType = res.headers.get("content-type") || "image/png";
    if (!contentType.toLowerCase().startsWith("image/")) {
      return NextResponse.json(
        { error: "Dữ liệu trả về không phải hình ảnh hợp lệ" },
        { status: 400 }
      );
    }

    const imageBuffer = await res.arrayBuffer();

    return new NextResponse(imageBuffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `attachment; filename="${encodeURIComponent(safeFilename)}"`,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "no-cache",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Lỗi tải xuống ảnh QR Code" },
      { status: 500 }
    );
  }
}
