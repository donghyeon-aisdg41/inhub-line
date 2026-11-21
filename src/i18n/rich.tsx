// 문구 가운데 일부만 굵게/링크로 꾸밀 때: rich("결과는 {contact}드려요.", { contact: <b>…</b> })
import { Fragment, type ReactNode } from "react";

export function rich(template: string, values: Record<string, ReactNode>): ReactNode {
  return template.split(/(\{\w+\})/g).map((part, i) => {
    const key = part.match(/^\{(\w+)\}$/)?.[1];
    return <Fragment key={i}>{key && key in values ? values[key] : part}</Fragment>;
  });
}
