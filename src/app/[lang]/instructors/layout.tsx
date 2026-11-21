// 이 구역의 강조색을 정한다 (globals.css 의 [data-section="find"])
export default function Layout({ children }: LayoutProps<"/[lang]/instructors">) {
  return (
    <div data-section="find" className="flex flex-1 flex-col">
      {children}
    </div>
  );
}
