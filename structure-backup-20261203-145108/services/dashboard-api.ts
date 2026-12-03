import { apiRequest } from './api';

export type StudentStats = {
  totalStudents: number;
  activeStudents: number;
  inactiveStudents: number;
};

type StudentStatsResponse = {
  stats: StudentStats;
};

export async function fetchDashboardStats(): Promise<StudentStats> {
  const response = await apiRequest<StudentStatsResponse>(
    '/students/stats'
  );

  return response.data.stats;
}
