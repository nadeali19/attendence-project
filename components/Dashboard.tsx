import React, { useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  PieChart, Pie, Cell 
} from 'recharts';
import { Users, UserCheck, Clock, AlertCircle } from 'lucide-react';
import { AttendanceRecord, AttendanceStatus, User } from '../types';

interface DashboardProps {
  users: User[];
  attendance: AttendanceRecord[];
}

const COLORS = ['#4f46e5', '#ef4444', '#f59e0b', '#10b981'];

const StatCard: React.FC<{ title: string; value: number; icon: React.ReactNode; color: string }> = ({ 
  title, value, icon, color 
}) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4 transition-transform hover:scale-[1.02]">
    <div className={`p-3 rounded-lg ${color} text-white`}>
      {icon}
    </div>
    <div>
      <p className="text-sm text-gray-500 font-medium">{title}</p>
      <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
    </div>
  </div>
);

const Dashboard: React.FC<DashboardProps> = ({ users, attendance }) => {
  const today = new Date().toISOString().split('T')[0];

  const stats = useMemo(() => {
    const todayRecords = attendance.filter(r => r.date === today);
    return {
      total: users.length,
      present: todayRecords.filter(r => r.status === AttendanceStatus.PRESENT).length,
      late: todayRecords.filter(r => r.status === AttendanceStatus.LATE).length,
      absent: todayRecords.filter(r => r.status === AttendanceStatus.ABSENT).length,
      excused: todayRecords.filter(r => r.status === AttendanceStatus.EXCUSED).length,
    };
  }, [users, attendance, today]);

  const weeklyData = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return d.toISOString().split('T')[0];
    });

    return last7Days.map(date => {
      const dailyRecs = attendance.filter(r => r.date === date);
      return {
        name: date.slice(5), // MM-DD
        Present: dailyRecs.filter(r => r.status === AttendanceStatus.PRESENT).length,
        Absent: dailyRecs.filter(r => r.status === AttendanceStatus.ABSENT).length,
        Late: dailyRecs.filter(r => r.status === AttendanceStatus.LATE).length,
      };
    });
  }, [attendance]);

  const pieData = [
    { name: 'Present', value: stats.present },
    { name: 'Absent', value: stats.absent },
    { name: 'Late', value: stats.late },
    { name: 'Excused', value: stats.excused },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Dashboard Overview</h2>
        <span className="text-sm text-gray-500 bg-white px-3 py-1 rounded-md shadow-sm border">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </span>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Users" 
          value={stats.total} 
          icon={<Users size={24} />} 
          color="bg-blue-500" 
        />
        <StatCard 
          title="Present Today" 
          value={stats.present} 
          icon={<UserCheck size={24} />} 
          color="bg-emerald-500" 
        />
        <StatCard 
          title="Late Today" 
          value={stats.late} 
          icon={<Clock size={24} />} 
          color="bg-amber-500" 
        />
        <StatCard 
          title="Absent Today" 
          value={stats.absent} 
          icon={<AlertCircle size={24} />} 
          color="bg-rose-500" 
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Weekly Attendance Trend</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Legend />
                <Bar dataKey="Present" fill="#10b981" radius={[4, 4, 0, 0]} barSize={20} />
                <Bar dataKey="Late" fill="#f59e0b" radius={[4, 4, 0, 0]} barSize={20} />
                <Bar dataKey="Absent" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Today's Distribution</h3>
          <div className="h-80 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={110}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
