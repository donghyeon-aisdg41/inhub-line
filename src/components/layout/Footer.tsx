// 모든 페이지 하단: 아시안허브 연락처, 오픈채팅, 개인정보 처리방침 (디자인은 3-1단계에서)
import Link from "next/link";
import { SITE_CONTACT } from "@/lib/constants/site";

export default function Footer() {
  return (
    <footer className="border-t border-gray-200 px-4 py-6 text-sm text-gray-600">
      <div className="mx-auto flex max-w-screen-sm flex-col gap-1">
        <p className="font-semibold">{SITE_CONTACT.orgName}</p>
        <p>
          전화 <a href={`tel:${SITE_CONTACT.phone}`}>{SITE_CONTACT.phone}</a>
        </p>
        <p>
          이메일 <a href={`mailto:${SITE_CONTACT.email}`}>{SITE_CONTACT.email}</a>
        </p>
        <p>
          <a href={SITE_CONTACT.openChatUrl} target="_blank" rel="noopener noreferrer">
            오픈채팅으로 문의하기
          </a>
        </p>
        <Link href="/privacy" className="underline">
          개인정보 처리방침
        </Link>
      </div>
    </footer>
  );
}
