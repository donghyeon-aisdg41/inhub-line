// DB 테이블의 한 행(row) 타입. supabase/schema.sql 과 맞춰서 고친다.
// (나중에 `npx supabase gen types typescript` 로 자동 생성한 타입으로 바꿔도 된다.)
import type { SubmissionStatus } from "@/lib/constants/options";

export type InstructorProfile = {
  id: string;
  nickname: string;
  intro: string | null;
  keywords: string[];
  nationality: string;
  fields: string[];
  class_formats: string[];
  targets: string[];
  regions: string[];
  /** 수업 가능 지역이 아니어도 일정에 따라 전국 가능 */
  nationwide: boolean;
  career: string | null;
  certificates: string | null;
  photo_path: string | null;
  is_public: boolean;
  /** 보관함에 넣은 때 (null 이면 보관 안 함) */
  archived_at: string | null;
  created_at: string;
  updated_at: string;
};

export type JobPost = {
  id: string;
  title: string;
  fields: string[];
  country: string | null;
  targets: string[];
  event_date: string | null;
  event_time: string | null;
  region: string | null;
  place: string | null;
  pay: string | null;
  deadline: string | null;
  headcount: number | null;
  description: string | null;
  is_public: boolean;
  is_closed: boolean;
  /** 이 공고가 나온 강의 요청 */
  request_id: string | null;
  created_at: string;
  updated_at: string;
};

export type LectureRequest = {
  id: string;
  fields: string[];
  country: string | null;
  targets: string[];
  headcount_range: string | null;
  region: string | null;
  address: string | null;
  preferred_date: string | null;
  preferred_time: string | null;
  schedule_flexible: boolean;
  class_format: string | null;
  budget_range: string | null;
  includes_material_cost: boolean;
  instructor_id: string | null;
  /** 실제로 보내기로 한 강사 (희망 강사와 별개) */
  matched_instructor_id: string | null;
  org_name: string;
  contact_name: string;
  contact_phone: string;
  contact_email: string | null;
  message: string | null;
  privacy_agreed: boolean;
  status: SubmissionStatus;
  admin_memo: string | null;
  created_at: string;
  updated_at: string;
};

export type Application = {
  id: string;
  job_post_id: string;
  applicant_name: string;
  applicant_phone: string;
  nationality: string | null;
  message: string | null;
  privacy_agreed: boolean;
  instructor_id: string | null;
  status: SubmissionStatus;
  admin_memo: string | null;
  created_at: string;
  updated_at: string;
};

/** 강사 활동 사진·기관 후기 (instructor_activities) */
export type InstructorActivity = {
  id: string;
  instructor_id: string;
  title: string;
  place: string | null;
  region: string | null;
  activity_date: string | null;
  photo_paths: string[];
  review: string | null;
  review_by: string | null;
  is_public: boolean;
  created_at: string;
  updated_at: string;
};

/** 관리자 메모·상태 변경 기록 (admin_notes). 요청이나 지원 중 하나에 붙는다. */
export type AdminNote = {
  id: string;
  request_id: string | null;
  application_id: string | null;
  kind: "memo" | "status";
  body: string;
  created_by: string | null;
  created_at: string;
};
