import { apiRequest } from './api';

export type TeacherStatus = 'active' | 'inactive';

export type Teacher = {
  id: string;
  fullName: string;
  email: string;
  status: TeacherStatus;
  createdAt: string;
};

type TeacherListResponse = {
  teachers: Teacher[];
  total: number;
};

type TeacherResponse = {
  teacher: Teacher;
};

export async function fetchTeachers(): Promise<Teacher[]> {
  const response = await apiRequest<TeacherListResponse>('/teachers');

  return response.data.teachers;
}

export async function createTeacher(data: {
  fullName: string;
  email: string;
  password: string;
}): Promise<Teacher> {
  const response = await apiRequest<TeacherResponse>('/teachers', {
    method: 'POST',
    body: JSON.stringify(data),
  });

  return response.data.teacher;
}

export async function updateTeacherStatus(
  id: string,
  status: TeacherStatus
): Promise<Teacher> {
  const response = await apiRequest<TeacherResponse>(
    `/teachers/${id}/status`,
    {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }
  );

  return response.data.teacher;
}