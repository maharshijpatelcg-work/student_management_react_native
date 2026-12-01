import { apiRequest } from './api';

export type AttendanceStatus =
  | 'present'
  | 'absent'
  | 'late'
  | 'leave';

export type AttendanceStudent = {
  studentId: string;
  fullName: string;
  admissionNumber: string | null;
  course: string;
  attendanceId: string | null;
  attendanceStatus: AttendanceStatus | null;
  remarks: string | null;
  updatedAt: string | null;
};

export type AttendanceSummary = {
  totalStudents: number;
  present: number;
  absent: number;
  late: number;
  leave: number;
  unmarked: number;
};

export type DailyAttendance = {
  date: string;
  students: AttendanceStudent[];
  summary: AttendanceSummary;
};

type AttendanceResponse = {
  date: string;
  students: AttendanceStudent[];
  summary: AttendanceSummary;
};

type SaveAttendanceResponse = {
  date: string;
  savedCount: number;
};

export type AttendanceInput = {
  studentId: string;
  status: AttendanceStatus;
  remarks?: string;
};

export async function fetchAttendance(
  date: string
): Promise<DailyAttendance> {
  const response = await apiRequest<AttendanceResponse>(
    `/attendance?date=${encodeURIComponent(date)}`
  );

  return response.data;
}

export async function saveAttendance(
  date: string,
  records: AttendanceInput[]
): Promise<SaveAttendanceResponse> {
  const response = await apiRequest<SaveAttendanceResponse>(
    '/attendance',
    {
      method: 'POST',
      body: JSON.stringify({
        date,
        records,
      }),
    }
  );

  return response.data;
}
