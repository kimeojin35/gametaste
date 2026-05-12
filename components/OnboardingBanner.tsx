import Link from "next/link";

export default function OnboardingBanner() {
  return (
    <Link
      href="/onboarding"
      className="card flex items-center justify-between gap-4 border-accent/40 bg-gradient-to-r from-accent/15 to-accent2/10 p-4 transition-colors hover:border-accent"
    >
      <div>
        <div className="text-sm font-semibold">취향 설정을 마무리하세요</div>
        <div className="text-xs text-muted">
          좋아하는 게임 3개를 고르면 매칭 피드가 시작돼요
        </div>
      </div>
      <span className="btn btn-primary !py-1.5 text-xs">시작하기</span>
    </Link>
  );
}
