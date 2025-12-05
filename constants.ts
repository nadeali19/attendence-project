import { User, UserRole, AttendanceRecord, AttendanceStatus } from './types';

export const MOCK_USERS: User[] = [
  { id: '1', name: 'Alice Johnson', email: 'alice@company.com', role: UserRole.EMPLOYEE, department: 'Engineering', avatar: 'https://picsum.photos/100/100?random=1' },
  { id: '2', name: 'Bob Smith', email: 'bob@company.com', role: UserRole.EMPLOYEE, department: 'Marketing', avatar: 'https://picsum.photos/100/100?random=2' },
  { id: '3', name: 'Charlie Davis', email: 'charlie@company.com', role: UserRole.STUDENT, department: 'CS 101', avatar: 'https://picsum.photos/100/100?random=3' },
  { id: '4', name: 'Diana Evans', email: 'diana@company.com', role: UserRole.EMPLOYEE, department: 'HR', avatar: 'https://picsum.photos/100/100?random=4' },
  { id: '5', name: 'Ethan Hunt', email: 'ethan@company.com', role: UserRole.STUDENT, department: 'Physics', avatar: 'https://picsum.photos/100/100?random=5' },
  { id: '6', name: 'Fiona Gallagher', email: 'fiona@company.com', role: UserRole.EMPLOYEE, department: 'Sales', avatar: 'https://picsum.photos/100/100?random=6' },
  { id: '7', name: 'George Martin', email: 'george@company.com', role: UserRole.STUDENT, department: 'Literature', avatar: 'https://picsum.photos/100/100?random=7' },
  { id: '8', name: 'Hannah Lee', email: 'hannah@company.com', role: UserRole.EMPLOYEE, department: 'Engineering', avatar: 'https://picsum.photos/100/100?random=8' },
];

// Generate some mock attendance for the last 7 days
const generateMockAttendance = (): AttendanceRecord[] => {
  const records: AttendanceRecord[] = [];
  const today = new Date();
  
  MOCK_USERS.forEach(user => {
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      const rand = Math.random();
      let status = AttendanceStatus.PRESENT;
      let checkIn = '09:00';
      let checkOut = '17:00';

      if (rand > 0.9) status = AttendanceStatus.ABSENT;
      else if (rand > 0.8) {
        status = AttendanceStatus.LATE;
        checkIn = '09:45';
      } else if (rand > 0.75) status = AttendanceStatus.EXCUSED;

      if (status === AttendanceStatus.ABSENT || status === AttendanceStatus.EXCUSED) {
        checkIn = undefined;
        checkOut = undefined;
      }

      records.push({
        id: `${user.id}-${dateStr}`,
        userId: user.id,
        date: dateStr,
        status,
        checkIn,
        checkOut
      });
    }
  });
  return records;
};

export const MOCK_ATTENDANCE = generateMockAttendance();
