// 관리자 화면 로딩 틀: 메뉴나 목록을 누르는 순간 바로 보여 준다.
// 서버(미국↔싱가포르)에서 데이터를 가져오는 동안 화면이 멈춘 것처럼 보이지 않게 하려는 것.
export default function AdminLoading() {
  return (
    <main
      className="mx-auto flex w-full max-w-screen-lg flex-col gap-6 px-4 py-8 sm:mx-0 sm:px-0 sm:py-2"
      aria-busy="true"
    >
      <p className="sr-only" role="status">
        불러오는 중…
      </p>
      <div className="flex flex-col gap-2" aria-hidden>
        <div className="h-8 w-40 animate-pulse rounded-lg bg-line" />
        <div className="h-4 w-64 animate-pulse rounded bg-line/70" />
      </div>
      <div className="flex flex-col gap-3" aria-hidden>
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4">
            <div className="h-5 w-1/3 animate-pulse rounded bg-line" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-line/70" />
            <div className="h-9 w-48 animate-pulse rounded-lg bg-line/70" />
          </div>
        ))}
      </div>
    </main>
  );
}
