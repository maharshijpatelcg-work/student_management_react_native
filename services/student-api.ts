import { apiRequest } from './api';
import type { Student, StudentStatus } from './student-storage';

type ApiStudent = {
  id: string;
  admissionNumber: string | null;
  fullName: string;
  email: string | null;
  phone: string | null;
  course: string;
  status: StudentStatus;
  admissionDate: string;
  createdAt: string;
  updatedAt: string;
};

type StudentListResponse = {
  students: ApiStudent[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

type StudentResponse = {
  student: ApiStudent;
};

function mapStudent(student: ApiStudent): Student {
  return {
    id: student.id,
    fullName: student.fullName,
    email: student.email ?? '',
    phone: student.phone ?? '',
    course: student.course,
    status: student.status,
    createdAt: student.createdAt,
    updatedAt: student.updatedAt,
  };
}

function getTodayDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function fetchStudents(): Promise<Student[]> {
  const response = await apiRequest<StudentListResponse>(
    '/students?limit=100'
  );

  return response.data.students.map(mapStudent);
}

export async function createStudent(data: {
  fullName: string;
  email: string;
  phone: string;
  course: string;
  status: StudentStatus;
}): Promise<Student> {
  const response = await apiRequest<StudentResponse>('/students', {
    method: 'POST',
    body: JSON.stringify({
      ...data,
      admissionDate: getTodayDate(),
    }),
  });

  return mapStudent(response.data.student);
}

export async function updateStudent(
  id: string,
  data: {
    fullName: string;
    email: string;
    phone: string;
    course: string;
    status: StudentStatus;
  }
): Promise<Student> {
  const response = await apiRequest<StudentResponse>(`/students/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });

  return mapStudent(response.data.student);
}

export async function deleteStudentById(id: string): Promise<void> {
  await apiRequest<{ id: string }>(`/students/${id}`, {
    method: 'DELETE',
  });
}
