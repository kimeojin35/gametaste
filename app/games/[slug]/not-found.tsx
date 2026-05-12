import Link from "next/link";

export default function NotFound() {
  return (
    <div className="card flex flex-col items-center gap-3 p-10 text-center">
      <div className="text-base font-semibold">
        아직 등록되지 않은 게임이에요
      </div>
      <p className="text-sm text-muted">
        다른 게임을 둘러보거나 등록을 요청할 수 있어요.
      </p>
      <Link href="/" className="btn btn-primary">
        홈으로 돌아가기
      </Link>
    </div>
  );
}
