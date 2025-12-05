import React, { useState, useEffect } from 'react';
import { User, AttendanceRecord, AttendanceStatus } from '../types';
import { Calendar, Save, CheckCircle2, Clock, XCircle, AlertTriangle } from 'lucide-react';

interface AttendanceModuleProps {
  users: User[];
  attendance: AttendanceRecord[];
  onUpdateAttendance: (records: AttendanceRecord[]) => void;
}

const Attendance: React.FC<AttendanceModuleProps> = ({ users, attendance, onUpdateAttendance }) => {
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [pendingChanges, setPendingChanges] = useState<Record<string, AttendanceStatus>>({});
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [showSuccessMsg, setShowSuccessMsg] = useState(false);

  // Derive current status for selected date
  const getStatusForUser = (userId: string) => {
    // Check pending first
    if (pendingChanges[userId]) return pendingChanges[userId];
    // Check existing records
    const record = attendance.find(r => r.userId === userId && r.date === selectedDate);
    return record ? record.status : AttendanceStatus.PENDING;
  };

  const handleStatusChange = (userId: string, status: AttendanceStatus) => {
    setPendingChanges(prev => ({ ...prev, [userId]: status }));
    setHasUnsavedChanges(true);
  };

  const saveAttendance = () => {
    const newRecords: AttendanceRecord[] = [];
    
    // Process pending changes
    Object.keys(pendingChanges).forEach(userId => {
      const status = pendingChanges[userId];
      // Generate ID
      const recordId = `${userId}-${selectedDate}`;
      
      let checkIn = undefined;
      let checkOut = undefined;

      if (status === AttendanceStatus.PRESENT) {
        checkIn = '09:00';
        checkOut = '17:00';
      } else if (status === AttendanceStatus.LATE) {
        checkIn = '09:45';
        checkOut = '17:00';
      }

      newRecords.push({
        id: recordId,
        userId,
        date: selectedDate,
        status,
        checkIn,
        checkOut
      });
    });

    onUpdateAttendance(newRecords);
    setPendingChanges({});
    setHasUnsavedChanges(false);
    setShowSuccessMsg(true);
    setTimeout(() => setShowSuccessMsg(false), 3000);
  };

  const StatusButton = ({ 
    status, 
    current, 
    onClick, 
    icon: Icon, 
    colorClass,
    activeClass 
  }: { 
    status: AttendanceStatus, 
    current: AttendanceStatus, 
    onClick: () => void, 
    icon: any,
    colorClass: string,
    activeClass: string
  }) => (
    <button
      onClick={onClick}
      className={`p-2 rounded-lg transition-all duration-200 flex items-center justify-center gap-1 sm:gap-2 flex-1
        ${current === status 
          ? `${activeClass} shadow-sm ring-2 ring-offset-1 ring-offset-gray-50 ring-opacity-50` 
          : 'bg-white text-gray-500 hover:bg-gray-50 border border-gray-200'}`}
      title={status}
    >
      <Icon size={16} />
      <span className="hidden lg:inline text-xs font-medium">{status}</span>
    </button>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Attendance Sheet</h2>
          <p className="text-gray-500 text-sm">Mark attendance for {selectedDate}</p>
        </div>
        
        <div className="flex items-center gap-4 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-none">
            <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="date" 
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none w-full bg-white"
            />
          </div>
          <button 
            onClick={saveAttendance}
            disabled={!hasUnsavedChanges}
            className={`flex items-center gap-2 px-6 py-2 rounded-lg transition-colors font-medium shadow-sm
              ${hasUnsavedChanges 
                ? 'bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer' 
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
          >
            <Save size={18} />
            Save
          </button>
        </div>
      </div>

      {showSuccessMsg && (
        <div className="bg-green-50 text-green-700 p-3 rounded-lg flex items-center gap-2 border border-green-200 animate-fade-in">
          <CheckCircle2 size={18} />
          Attendance saved successfully.
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider w-1/4">Employee / Student</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider w-1/4">Department</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider w-1/2 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {users.map(user => {
                const status = getStatusForUser(user.id);
                return (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img src={user.avatar} alt="" className="w-8 h-8 rounded-full" />
                        <span className="font-medium text-gray-900">{user.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600 text-sm">
                      {user.department}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2 max-w-md mx-auto">
                        <StatusButton 
                          status={AttendanceStatus.PRESENT}
                          current={status}
                          onClick={() => handleStatusChange(user.id, AttendanceStatus.PRESENT)}
                          icon={CheckCircle2}
                          colorClass="text-green-600"
                          activeClass="bg-green-100 text-green-700 ring-green-500"
                        />
                        <StatusButton 
                          status={AttendanceStatus.LATE}
                          current={status}
                          onClick={() => handleStatusChange(user.id, AttendanceStatus.LATE)}
                          icon={Clock}
                          colorClass="text-yellow-600"
                          activeClass="bg-yellow-100 text-yellow-700 ring-yellow-500"
                        />
                        <StatusButton 
                          status={AttendanceStatus.ABSENT}
                          current={status}
                          onClick={() => handleStatusChange(user.id, AttendanceStatus.ABSENT)}
                          icon={XCircle}
                          colorClass="text-red-600"
                          activeClass="bg-red-100 text-red-700 ring-red-500"
                        />
                        <StatusButton 
                          status={AttendanceStatus.EXCUSED}
                          current={status}
                          onClick={() => handleStatusChange(user.id, AttendanceStatus.EXCUSED)}
                          icon={AlertTriangle}
                          colorClass="text-blue-600"
                          activeClass="bg-blue-100 text-blue-700 ring-blue-500"
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Attendance;
