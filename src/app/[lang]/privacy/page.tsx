// 개인정보 처리방침 (초안)
// ⚠️ <Blank> 로 표시한 곳은 대표님 확인 후 채워야 한다. 채운 뒤 <Blank> 를 지우고 글자만 남기면 된다.
// 항목은 개인정보 보호법 제30조(처리방침에 넣어야 하는 내용)를 기준으로 정리했다. 공개 전에 대표님·필요하면 전문가 확인을 받을 것.
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DEFAULT_LOCALE } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { SITE_CONTACT } from "@/lib/constants/site";

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getI18n();
  return { title: m.privacy.metaTitle };
}

/** 아직 정하지 않은 내용. 화면에 주황색으로 보여서 빠뜨리지 않게 한다. */
function Blank({ children }: { children: ReactNode }) {
  return (
    <mark className="rounded bg-accent-soft px-1 font-bold text-accent">[대표님 확인 필요: {children}]</mark>
  );
}

function Section({ no, title, children }: { no: number; title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-bold">
        {no}. {title}
      </h2>
      <div className="flex flex-col gap-3 text-base leading-relaxed">{children}</div>
    </section>
  );
}

/** 표 대신 휴대폰에서 읽기 쉬운 카드 목록 */
function ItemList({ items }: { items: { title: string; body: ReactNode }[] }) {
  return (
    <ul className="flex flex-col gap-2">
      {items.map((item) => (
        <li key={item.title} className="rounded-xl bg-surface p-4">
          <p className="font-bold">{item.title}</p>
          <div className="mt-1 text-ink-muted">{item.body}</div>
        </li>
      ))}
    </ul>
  );
}

export default async function PrivacyPage() {
  const { locale, m } = await getI18n();
  return (
    <main className="mx-auto flex w-full max-w-screen-sm flex-1 flex-col gap-8 px-4 py-8">
      <header className="flex flex-col gap-3">
        <h1 className="text-2xl font-bold">{m.privacy.title}</h1>
        {/* 법적 문서라 한국어 원문이 기준. 다른 언어로 보고 있으면 그 안내를 보여준다. */}
        {locale !== DEFAULT_LOCALE && <p className="text-sm text-ink-muted">ⓘ {m.privacy.koreanOnly}</p>}
        <p className="text-base leading-relaxed">
          {SITE_CONTACT.orgName}(이하 ‘아시안허브’)는 InHub 서비스에서 받은 개인정보를 「개인정보 보호법」에 따라 안전하게
          다루고 있어요. 어떤 정보를 왜 받고, 얼마나 보관하고, 어떻게 지우는지 알려 드려요.
        </p>
      </header>

      <Section no={1} title="개인정보를 받는 목적">
        <p>받은 개인정보는 아래 목적으로만 쓰고, 목적이 바뀌면 미리 알리고 다시 동의를 받아요.</p>
        <ItemList
          items={[
            { title: "강의 요청 처리", body: "기관의 강의 요청을 확인하고, 담당자에게 연락해 강사를 연결해요." },
            { title: "일자리 지원 처리", body: "강사의 공고 지원을 확인하고, 지원자에게 연락해 수업을 연결해요." },
            { title: "강사 소개", body: "아시안허브 소속 강사의 프로필을 기관이 볼 수 있게 사이트에 보여줘요." },
          ]}
        />
      </Section>

      <Section no={2} title="받는 개인정보 항목">
        <p>회원가입은 없어요. 아래 정보는 각 폼에 직접 쓰신 내용만 받아요.</p>
        <ItemList
          items={[
            {
              title: "강의 요청 (기관)",
              body: (
                <>
                  필수: 기관명, 담당자 이름, 연락처
                  <br />
                  선택: 이메일, 수업 장소 주소, 요청 사항
                </>
              ),
            },
            {
              title: "일자리 지원 (강사)",
              body: (
                <>
                  필수: 이름(또는 닉네임), 전화번호, 국적
                  <br />
                  선택: 하고 싶은 말
                </>
              ),
            },
            {
              title: "강사 프로필 (아시안허브가 강사의 동의를 받아 작성)",
              body: (
                <>
                  닉네임, 사진, 국적, 한 줄 소개, 수업 분야·방식·대상, 활동 경력, 자격증, 수업 가능 지역
                  <br />
                  공개하기로 한 프로필만 사이트에 보여요.
                </>
              ),
            },
            {
              title: "자동으로 생기는 정보",
              body: "요청·지원한 날짜와 시간. 관리자 로그인에만 쿠키를 쓰고, 방문자에게는 광고·분석용 쿠키를 쓰지 않아요.",
            },
          ]}
        />
      </Section>

      <Section no={3} title="보관 기간">
        <ItemList
          items={[
            {
              title: "강의 요청·일자리 지원",
              body: (
                <>
                  매칭과 관련 업무가 끝난 날부터 1년 동안 보관한 뒤 지워요.
                </>
              ),
            },
            {
              title: "강사 프로필",
              body: (
                <>
                  강사가 아시안허브 활동을 그만두거나 삭제를 요청하면 바로 지워요.
                </>
              ),
            },
          ]}
        />
        <p>법에 따라 더 오래 보관해야 하는 정보가 있으면, 그 기간 동안만 따로 보관해요.</p>
      </Section>

      <Section no={4} title="다른 사람에게 주는 경우">
        <p>
          받은 개인정보를 다른 사람이나 다른 곳에 주지 않아요. 기관과 강사를 연결할 때도 아시안허브가 가운데서 양쪽에 각각
          연락해 일정을 맞추고, 기관 담당자와 강사의 연락처를 서로에게 알려 주지 않아요.
        </p>
        <p>법에 정해진 경우(수사기관의 적법한 요청 등)는 예외예요.</p>
      </Section>

      <Section no={5} title="개인정보 처리를 맡기는 곳">
        <p>사이트를 운영하기 위해 아래 회사의 서비스를 써요. 이 회사들은 정보를 맡아서 보관·처리만 해요.</p>
        <ItemList
          items={[
            {
              title: "Supabase Inc. (미국)",
              body: (
                <>
                  데이터 저장(데이터베이스, 강사 사진), 관리자 로그인. 저장 위치: 싱가포르
                </>
              ),
            },
            { title: "Vercel Inc. (미국)", body: "사이트 운영(호스팅). 저장 위치: 미국" },
            {
              title: "Resend Inc. (미국)",
              body: "새 강의 요청·지원이 들어왔을 때 관리자에게 알림 메일 보내기. 메일에는 기관명·담당자 이름 또는 지원자 이름·국적과 요청 요약만 들어가고, 연락처는 넣지 않아요. 저장 위치: 미국",
            },
          ]}
        />
        <p className="font-bold">개인정보의 국외 이전</p>
        <p>
          위 회사들의 서버가 외국에 있어서, 사이트에 입력한 정보는 입력하는 즉시 인터넷을 통해 아래 나라로 옮겨져 보관·처리돼요.
        </p>
        <ItemList
          items={[
            { title: "옮겨지는 나라", body: "싱가포르(Supabase), 미국(Vercel, Resend)" },
            { title: "옮겨지는 정보", body: "2번 ‘받는 항목’과 같아요. 메일 알림(Resend)에는 연락처를 빼고 보내요." },
            { title: "목적", body: "정보 보관, 사이트 운영, 관리자 알림" },
            { title: "보관 기간", body: "3번 ‘보관 기간’과 같아요. 기간이 끝나면 지워요." },
          ]}
        />
        <p>
          국외 이전을 원하지 않으시면 사이트로 요청·지원하는 대신 아시안허브에 전화나 오픈채팅으로 직접 연락해 주세요.
        </p>
      </Section>

      <Section no={6} title="개인정보를 지우는 방법">
        <p>
          보관 기간이 끝나거나 목적을 이루면 지체 없이 지워요. 데이터베이스의 정보는 다시 살릴 수 없는 방법으로 지우고, 종이에
          적은 정보가 있으면 잘게 자르거나 태워서 없애요.
        </p>
      </Section>

      <Section no={7} title="내 정보에 대한 권리">
        <p>
          언제든지 내 개인정보를 보여 달라고, 고쳐 달라고, 지워 달라고, 그만 쓰라고 요청할 수 있어요. 아래 개인정보
          보호책임자에게 전화·이메일·카카오톡 채널로 말씀해 주시면 바로 처리해 드려요.
        </p>
        <p>법정대리인이나 위임을 받은 사람을 통해서도 요청할 수 있어요.</p>
      </Section>

      <Section no={8} title="개인정보를 지키기 위한 노력">
        <ul className="list-disc space-y-1 pl-5">
          <li>요청·지원 정보는 로그인한 관리자만 볼 수 있어요. 방문자는 등록만 하고 다시 볼 수 없어요.</li>
          <li>관리자 계정은 꼭 필요한 사람에게만 줘요.</li>
          <li>사이트와 주고받는 정보는 암호화(HTTPS)해서 보내요.</li>
          <li>자동 등록 프로그램을 막는 장치를 쓰고 있어요.</li>
        </ul>
      </Section>

      <Section no={9} title="개인정보 보호책임자">
        <ItemList
          items={[
            {
              title: "개인정보 보호책임자",
              body: (
                <>
                  이름·직책: 오종문 이사
                  <br />
                  연락처: 02-6713-3028 · angeloh@asianhub.kr
                </>
              ),
            },
            {
              title: "문의",
              body: (
                <>
                  전화 {SITE_CONTACT.phone} · 이메일 {SITE_CONTACT.email}
                </>
              ),
            },
          ]}
        />
      </Section>

      <Section no={10} title="도움을 받을 수 있는 곳">
        <p>개인정보 침해로 도움이 필요하면 아래 기관에 문의할 수 있어요.</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>개인정보분쟁조정위원회: 1833-6972 (www.kopico.go.kr)</li>
          <li>개인정보침해신고센터: 118 (privacy.kisa.or.kr)</li>
          <li>대검찰청: 1301 (www.spo.go.kr)</li>
          <li>경찰청: 182 (ecrm.police.go.kr)</li>
        </ul>
      </Section>

      <Section no={11} title="처리방침의 변경">
        <p>
          이 처리방침은 <Blank>시행일 (예: 2026년 12월 1일)</Blank>부터 적용돼요. 내용이 바뀌면 이 페이지에서 미리 알려
          드려요.
        </p>
      </Section>
    </main>
  );
}
