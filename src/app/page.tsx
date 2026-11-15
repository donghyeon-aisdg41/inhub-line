// 메인: 기관용·강사용 입구 버튼 2개 (디자인은 3-1단계에서)
import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-screen-sm flex-1 flex-col gap-6 p-4">
      <h1 className="text-2xl font-bold">InHub</h1>
      <p>아시안허브 이주민 강사와 수업이 필요한 기관을 연결해요.</p>
      <div className="flex flex-col gap-3">
        <Link href="/find" className="rounded-xl bg-gray-900 p-5 text-center text-lg font-bold text-white">
          강사를 찾아요 (기관)
        </Link>
        <Link href="/jobs" className="rounded-xl border-2 border-gray-900 p-5 text-center text-lg font-bold">
          일자리를 찾아요 (강사)
        </Link>
      </div>
    </main>
  );
}
