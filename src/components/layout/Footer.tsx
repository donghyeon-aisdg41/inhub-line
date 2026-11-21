"use client";

// 모든 페이지 하단: 아시안허브 연락처, 카카오톡 채널, 개인정보 처리방침
import { KakaoContact } from "./KakaoContact";
import { TutorialOpenButton } from "./Tutorial";
import { useI18n } from "@/i18n/client";
import Link from "@/i18n/Link";
import { SITE_CONTACT } from "@/lib/constants/site";

/** tutorial: 관리자 화면에는 튜토리얼이 없어서 끈다 */
export default function Footer({ tutorial = true }: { tutorial?: boolean }) {
  const { m } = useI18n();
  return (
    <footer className="mt-12 border-t border-line bg-canvas">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-ink-muted sm:flex-row sm:items-start sm:justify-between sm:px-8">
        <div className="flex flex-col gap-2">
          <p className="text-base font-bold text-ink">{m.footer.operatedBy}</p>
          <p>{m.footer.intro}</p>
          <ul className="flex flex-wrap gap-x-4 gap-y-1">
            <li>
              {m.footer.phone}{" "}
              <a href={`tel:${SITE_CONTACT.phone}`} dir="ltr" className="font-medium text-ink underline-offset-2 hover:underline">
                {SITE_CONTACT.phone}
              </a>
            </li>
            <li>
              {m.footer.email}{" "}
              <a href={`mailto:${SITE_CONTACT.email}`} className="font-medium text-ink underline-offset-2 hover:underline">
                {SITE_CONTACT.email}
              </a>
            </li>
          </ul>
        </div>

        <div className="flex flex-col items-start gap-3 sm:items-end">
          <KakaoContact />
          <div className="flex gap-4">
            {tutorial && <TutorialOpenButton className="hover:underline" />}
            <Link href="/privacy" className="font-bold text-ink hover:underline">
              {m.footer.privacy}
            </Link>
            <Link href="/admin" className="hover:underline">
              {m.nav.admin}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
