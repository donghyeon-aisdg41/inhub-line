// 이 구역의 강조색을 정한다 (globals.css 의 [data-section="jobs"])
export default function Layout({ children }: LayoutProps<"/[lang]/jobs">) {
  return (
    <div data-section="jobs" className="flex flex-1 flex-col">
      {children}
    </div>
  );
}
