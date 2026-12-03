import AsyncStorage from '@react-native-async-storage/async-storage';

export type StudentStatus = 'active' | 'inactive';

export type Student = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  course: string;
  status: StudentStatus;
  createdAt: string;
  updatedAt: string;
};

const STORAGE_KEY = '@insteva/students/v1';

function isStudent(value: unknown): value is Student {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const student = value as Record<string, unknown>;

  return (
    typeof student.id === 'string' &&
    typeof student.fullName === 'string' &&
    typeof student.email === 'string' &&
    typeof student.phone === 'string' &&
    typeof student.course === 'string' &&
    (student.status === 'active' || student.status === 'inactive') &&
    typeof student.createdAt === 'string' &&
    typeof student.updatedAt === 'string'
  );
}

export async function getStudents(): Promise<Student[]> {
  const storedData = await AsyncStorage.getItem(STORAGE_KEY);

  if (!storedData) {
    return [];
  }

  const parsedData: unknown = JSON.parse(storedData);

  if (!Array.isArray(parsedData)) {
    throw new Error('Invalid student storage format.');
  }

  return parsedData.filter(isStudent);
}

export async function saveStudents(students: Student[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(students));
}