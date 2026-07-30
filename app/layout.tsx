import type { Metadata } from "next";
import "./globals.css";

const siteUrl = "https://waydefu.github.io/mata/";
const description =
  "貼上 Facebook 或 Instagram 貼文網址，整理圖片、文案並顯示偵測到的地點。";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "MATA｜把收藏的地方放進地圖",
  description,
  openGraph: {
    title: "MATA｜把收藏的地方放進地圖",
    description,
    type: "website",
    url: siteUrl,
    images: [
      {
        url: `${siteUrl}og.png`,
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
    images: [`${siteUrl}og.png`],
  },
};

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
