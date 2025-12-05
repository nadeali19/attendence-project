export enum UserRole {
  ADMIN = 'Admin',
  EMPLOYEE = 'Employee',
  STUDENT = 'Student',
}

export enum AttendanceStatus {
  PRESENT = 'Present',
  ABSENT = 'Absent',
  LATE = 'Late',
  EXCUSED = 'Excused',
  PENDING = 'Pending'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  avatar: string;
}

export interface AttendanceRecord {
  id: string;
  userId: string;
  date: string; // ISO Date string YYYY-MM-DD
  status: AttendanceStatus;
  checkIn?: string;
  checkOut?: string;
}

export interface DashboardStats {
  totalUsers: number;
  presentToday: number;
  lateToday: number;
  absentToday: number;
}

export type ViewState = 'DASHBOARD' | 'USERS' | 'ATTENDANCE' | 'REPORTS';
