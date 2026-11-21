// 어느 화면에도 맞지 않는 주소 → 언어별 '찾을 수 없는 페이지'를 보여준다
import { notFound } from "next/navigation";

export default function Missing() {
  notFound();
}
