import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "지층의 의회: 이의 있습니다!",
  description:
    "같은 지구, 같은 증거, 다른 결론. 가상의 인류세 워킹그룹에서 조사하고 논박하며 당신의 권고안을 통과시키는 게임.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
