import type { UserRole } from "../types";

export const APPLICATION_TYPES_BY_ROLE: Record<UserRole, string[]> = {
  student: ["certificate", "retake", "academic_leave", "transfer_group", "dorm", "scholarship"],
  teacher: ["teacher_leave", "conference", "equipment", "schedule_change", "publication"],
  admin: ["certificate", "retake", "academic_leave", "teacher_leave", "conference"],
};
