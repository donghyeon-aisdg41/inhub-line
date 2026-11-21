// 모든 페이지 하단: 아시안허브 연락처, 오픈채팅, 개인정보 처리방침
import Link from "next/link";
import { SITE_CONTACT } from "@/lib/constants/site";

export default function Footer() {
  return (
    <footer className="mt-12 border-t border-line bg-canvas">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-ink-muted sm:flex-row sm:items-start sm:justify-between sm:px-8">
        <div className="flex flex-col gap-2">
          <p className="text-base font-bold text-ink">운영 · {SITE_CONTACT.orgName}</p>
          <p>수업 문의는 아래 연락처나 오픈채팅으로 편하게 연락 주세요.</p>
          <ul className="flex flex-wrap gap-x-4 gap-y-1">
            <li>
              전화{" "}
              <a href={`tel:${SITE_CONTACT.phone}`} className="font-medium text-ink underline-offset-2 hover:underline">
                {SITE_CONTACT.phone}
              </a>
            </li>
            <li>
              이메일{" "}
              <a href={`mailto:${SITE_CONTACT.email}`} className="font-medium text-ink underline-offset-2 hover:underline">
                {SITE_CONTACT.email}
              </a>
            </li>
          </ul>
        </div>

        <div className="flex flex-col items-start gap-3 sm:items-end">
          <a
            href={SITE_CONTACT.openChatUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-fit items-center rounded-[10px] bg-[#FEE500] px-4 py-2.5 text-sm font-bold text-[#191919]"
          >
            오픈채팅으로 문의하기
          </a>
          <div className="flex gap-4">
            <Link href="/privacy" className="font-bold text-ink hover:underline">
              개인정보 처리방침
            </Link>
            <Link href="/admin" className="hover:underline">
              관리자
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
