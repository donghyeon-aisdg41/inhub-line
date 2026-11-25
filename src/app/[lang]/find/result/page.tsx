// 추천 결과: 답변과 강사 프로필을 비교해서 맞는 강사를 위에서부터 보여준다.
// 맞는 강사가 0명이면 조건을 완화한 추천과 문의 방법(카카오톡 채널, 연락처)을 안내한다.
import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { KakaoContact } from "@/components/layout/KakaoContact";
import { KoreanContentNote } from "@/components/layout/KoreanContentNote";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Tag } from "@/components/ui/Tag";
import { fmt, optionName, optionNames } from "@/i18n/config";
import Link from "@/i18n/Link";
import type { Messages } from "@/i18n/messages/ko";
import { getI18n } from "@/i18n/server";
import { SITE_CONTACT } from "@/lib/constants/site";
import { listPublicInstructors, type PublicInstructor } from "@/lib/data/public-instructors";
import { answersToQuery, isComplete, parseAnswers, type FindAnswers } from "@/lib/find-answers";
import { CountryArt } from "@/components/instructor/CountryArt";
import { photoUrl } from "@/lib/photos";
import { recommend, type Match } from "@/lib/recommend";

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getI18n();
  return { title: m.result.metaTitle };
}

export default async function FindResultPage({ searchParams }: PageProps<"/[lang]/find/result">) {
  const { m } = await getI18n();
  return (
    <main className="mx-auto flex w-full max-w-screen-sm flex-1 flex-col gap-6 px-4 py-8">
      <Suspense fallback={<p className="py-8 text-center text-ink-muted">{m.result.loading}</p>}>
        {searchParams.then((params) => (
          <Result answers={parseAnswers(params)} />
        ))}
      </Suspense>
    </main>
  );
}

async function Result({ answers }: { answers: FindAnswers }) {
  const { m } = await getI18n();
  const r = m.result;
  const o = m.options;
  const query = answersToQuery(answers);

  if (!isComplete(answers)) {
    return (
      <Card className="flex flex-col items-start gap-4">
        <h1 className="text-xl font-bold">{r.incompleteTitle}</h1>
        <p className="text-ink-muted">{r.incompleteBody}</p>
        <ButtonLink href={query ? `/find?${query}` : "/find"} size="lg">
          {r.incompleteCta}
        </ButtonLink>
      </Card>
    );
  }

  const instructors = await listPublicInstructors();
  const { matches, relaxed } = recommend(
    {
      fields: answers.fields,
      country: answers.country,
      targets: answers.targets,
      region: answers.region,
      classFormat: answers.format,
    },
    instructors,
  );

  return (
    <>
      <section className="flex flex-col gap-2">
        <h1 className="text-2xl leading-snug font-bold">
          {relaxed ? r.notFound : fmt(r.found, { country: optionName(o.countries, answers.country), n: matches.length })}
        </h1>
        <p className="text-base text-ink-muted">
          {optionNames(o.fields, answers.fields)} · {optionNames(o.targets, answers.targets)} · {optionName(o.regions, answers.region)}
        </p>
        <Link href={`/find?${query}`} className="w-fit text-sm font-bold text-brand hover:underline">
          {r.editAnswers}
        </Link>
      </section>

      {relaxed && (
        <Card className="flex flex-col gap-3 border-accent bg-accent-soft">
          <p className="font-bold text-ink">{matches.length > 0 ? r.relaxedSimilar : r.relaxedNone}</p>
          <p className="text-sm text-ink">{r.relaxedHelp}</p>
          <div className="flex flex-wrap gap-2">
            <KakaoContact />
            <a
              href={`tel:${SITE_CONTACT.phone}`}
              className="inline-flex min-h-11 items-center rounded-xl border border-line bg-surface px-4 font-bold text-ink"
            >
              {fmt(m.common.callShort, { phone: SITE_CONTACT.phone })}
            </a>
          </div>
        </Card>
      )}

      {matches.length > 0 && <KoreanContentNote />}
      {matches.length > 1 && <p className="-mb-3 text-sm text-ink-muted">{m.common.sortNote}</p>}

      {matches.length > 0 && (
        <ul className="flex flex-col gap-3">
          {matches.map((match) => (
            <li key={match.instructor.id}>
              <InstructorCard match={match} query={query} m={m} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function InstructorCard({ match, query, m }: { match: Match<PublicInstructor>; query: string; m: Messages }) {
  const { instructor: i, matched } = match;
  const o = m.options;
  const r = m.result;
  const src = photoUrl(i.photo_path);
  // 조건이 같은 강사끼리도 구분되게 경력을 두 줄까지 보여 준다
  const career = (i.career ?? "").split(/\r?\n/).map((c) => c.trim()).filter(Boolean).slice(0, 2);
  const reasons = [
    matched.country && fmt(r.reasonCountry, { country: optionName(o.countries, i.nationality) }),
    ...matched.fields.map((f) => optionName(o.fields, f)),
    ...matched.targets.map((t) => optionName(o.targets, t)),
    matched.classFormat && i.class_formats.length > 0 && r.reasonFormat,
    matched.region && r.reasonRegion,
    matched.nationwide && m.common.nationwide,
  ].filter(Boolean) as string[];

  return (
    <Link
      href={`/instructors/${i.id}?${query}`}
      className="flex gap-4 rounded-2xl border border-line bg-surface p-4 transition-colors hover:border-brand"
    >
      <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-canvas">
        {src ? (
          <Image src={src} alt={fmt(r.photoAlt, { name: i.nickname })} fill sizes="80px" className="object-cover" />
        ) : (
          <CountryArt country={i.nationality} name={i.nickname} />
        )}
      </div>
      <div className="flex min-w-0 flex-col gap-1.5">
        <p className="flex flex-wrap items-baseline gap-x-2">
          <span className="text-lg font-bold">{i.nickname}</span>
          <span className="text-sm text-ink-muted">{optionName(o.countries, i.nationality)}</span>
        </p>
        {i.intro && <p className="line-clamp-2 text-sm text-ink">{i.intro}</p>}
        {reasons.length > 0 && (
          <div className="flex flex-wrap gap-1" aria-label={r.matchedAria}>
            {reasons.map((reason) => (
              <Tag key={reason} tone="brand" className="px-2 py-0.5 text-xs">
                ✓ {reason}
              </Tag>
            ))}
          </div>
        )}
        {career.length > 0 && (
          <ul className="flex flex-col gap-0.5 text-xs text-ink-muted" lang="ko">
            {career.map((c) => (
              <li key={c} className="truncate">
                · {c}
              </li>
            ))}
          </ul>
        )}
        {i.class_formats.length > 0 && (
          <p className="text-xs text-ink-muted">{fmt(r.classFormats, { list: optionNames(o.formats, i.class_formats) })}</p>
        )}
        <span className="mt-1 flex min-h-10 w-fit items-center rounded-lg bg-brand px-4 text-sm font-bold text-on-brand">
          {m.common.viewDetails}
        </span>
      </div>
    </Link>
  );
}
