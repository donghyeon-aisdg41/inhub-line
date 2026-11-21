"use client";

// next/link 대신 쓰는 링크: '/jobs' 처럼 사이트 안 주소를 지금 언어 주소(/en/jobs)로 바꿔 준다.
import NextLink from "next/link";
import type { ComponentProps } from "react";
import { useI18n } from "./client";

export default function Link({ href, ...props }: ComponentProps<typeof NextLink>) {
  const { path } = useI18n();
  return <NextLink href={typeof href === "string" ? path(href) : href} {...props} />;
}
