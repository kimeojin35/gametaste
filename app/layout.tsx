import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";

export const metadata: Metadata = {
  title: "gametaste — 취향 기반 게임 발견",
  description:
    "퇴근 후 5분 안에 오늘 밤 플레이할 게임을 발견하고, 한줄 리뷰를 남기는 곳.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body className="font-sans">
        <header className="sticky top-0 z-30 border-b border-border bg-bg/80 backdrop-blur">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
            <Link
              href="/"
              className="flex items-center gap-2 text-lg font-semibold tracking-tight"
            >
              <span className="inline-block h-6 w-6 rounded-md bg-gradient-to-br from-accent to-accent2" />
              gametaste
            </Link>
            <nav className="flex items-center gap-1 text-sm">
              <Link
                href="/"
                className="rounded-md px-3 py-1.5 text-muted hover:text-text"
              >
                홈
              </Link>
              <Link
                href="/onboarding"
                className="rounded-md px-3 py-1.5 text-muted hover:text-text"
              >
                취향 설정
              </Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
        <footer className="mx-auto max-w-5xl px-4 py-10 text-xs text-muted">
          gametaste · sketch · 취향 기반 게임 발견 + 한줄 리뷰
        </footer>
      </body>
    </html>
  );
}
