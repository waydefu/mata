import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const headerStore = await headers();
  const host =
    headerStore.get("x-forwarded-host") ??
    headerStore.get("host") ??
    "localhost:3000";
  const protocol =
    headerStore.get("x-forwarded-proto") ??
    (host.startsWith("localhost") ? "http" : "https");
  const baseUrl = new URL(`${protocol}://${host}`);
  const description =
    "貼上 Facebook 或 Instagram 貼文網址，整理圖片、文案並顯示偵測到的地點。";

  return {
    metadataBase: baseUrl,
    title: "MATA｜把收藏的地方放進地圖",
    description,
    openGraph: {
      title: "MATA｜把收藏的地方放進地圖",
      description,
      type: "website",
      images: [
        {
          url: new URL("/og.png", baseUrl).toString(),
          width: 1743,
          height: 909,
          alt: "MATA—把收藏的地方，放進你的地圖裡。",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "MATA｜把收藏的地方放進地圖",
      description,
      images: [new URL("/og.png", baseUrl).toString()],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-Hant">
      <body>{children}</body>
    </html>
  );
}
