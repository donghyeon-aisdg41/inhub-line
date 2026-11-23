// DB 테이블의 한 행(row) 타입. supabase/schema.sql 과 맞춰서 고친다.
// (나중에 `npx supabase gen types typescript` 로 자동 생성한 타입으로 바꿔도 된다.)
import type { SubmissionStatus } from "@/lib/constants/options";
import type { Translations } from "@/lib/localize";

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
  career: string | null;
  certificates: string | null;
  photo_path: string | null;
  is_public: boolean;
  /** 자동 번역 (supabase/add-translations.sql) */
  translations: Translations;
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
  /** 자동 번역 (supabase/add-translations.sql) */
  translations: Translations;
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
  /** 자동 번역 (supabase/add-translations.sql) */
  translations: Translations;
  created_at: string;
  updated_at: string;
};
