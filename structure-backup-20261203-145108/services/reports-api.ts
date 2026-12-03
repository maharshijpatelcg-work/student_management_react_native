import { apiRequest } from './api';

export type ReportStudents = {
  totalStudents: number;
  activeStudents: number;
  inactiveStudents: number;
};

export type ReportAttendance = {
  totalMarked: number;
  present: number;
  absent: number;
  late: number;
  leave: number;
  attendanceRate: number;
};

export type ReportFees = {
  totalAssigned: number;
  totalCollected: number;
  collectedInRange: number;
  outstandingAmount: number;
};

export type ReportTrend = {
  date: string;
  present: number;
  absent: number;
  late: number;
  leave: number;
  collectedAmount: number;
};

export type InstituteReport = {
  range: {
    from: string;
    to: string;
  };
  students: ReportStudents;
  attendance: ReportAttendance;
  fees: ReportFees;
  trends: ReportTrend[];
};

type ReportResponse = {
  report: InstituteReport;
};

export async function fetchInstituteReport(
  from: string,
  to: string
): Promise<InstituteReport> {
  const response = await apiRequest<InstituteReport>(
    `/reports/overview?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`
  );

  return response.data;
}