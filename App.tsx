import React, { useState, useEffect } from 'react';
import { ViewState, User, AttendanceRecord } from './types';
import { MOCK_USERS, MOCK_ATTENDANCE } from './constants';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import UserManagement from './components/UserManagement';
import Attendance from './components/Attendance';
import Reports from './components/Reports';
import Login from './components/Login';
import { Menu, Bell } from 'lucide-react';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentView, setCurrentView] = useState<ViewState>('DASHBOARD');
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  
  // App Data State (simulating a database)
  const [users, setUsers] = useState<User[]>(MOCK_USERS);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(MOCK_ATTENDANCE);

  // Prevent scrolling when mobile menu is open
  useEffect(() => {
    if (isMobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
  }, [isMobileOpen]);

  const handleAddUser = (user: User) => {
    setUsers([...users, user]);
  };

  const handleDeleteUser = (id: string) => {
    setUsers(users.filter(u => u.id !== id));
  };

  const handleUpdateAttendance = (newRecords: AttendanceRecord[]) => {
    // Remove old records for the same day/user if they exist, then add new ones
    // This is a simple upsert logic for the mock
    const newRecordIds = new Set(newRecords.map(r => r.id));
    const keptRecords = attendance.filter(r => !newRecordIds.has(r.id));
    setAttendance([...keptRecords, ...newRecords]);
  };

  if (!isAuthenticated) {
    return <Login onLogin={() => setIsAuthenticated(true)} />;
  }

  const renderContent = () => {
    switch (currentView) {
      case 'DASHBOARD':
        return <Dashboard users={users} attendance={attendance} />;
      case 'USERS':
        return <UserManagement users={users} onAddUser={handleAddUser} onDeleteUser={handleDeleteUser} />;
      case 'ATTENDANCE':
        return <Attendance users={users} attendance={attendance} onUpdateAttendance={handleUpdateAttendance} />;
      case 'REPORTS':
        return <Reports users={users} attendance={attendance} />;
      default:
        return <Dashboard users={users} attendance={attendance} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar 
        currentView={currentView} 
        onNavigate={setCurrentView} 
        onLogout={() => setIsAuthenticated(false)}
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
      />

      <div className="flex-1 flex flex-col lg:ml-64 transition-all duration-300">
        {/* Header */}
        <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <button 
            className="lg:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
            onClick={() => setIsMobileOpen(true)}
          >
            <Menu size={24} />
          </button>
          
          <h1 className="text-xl font-bold text-gray-800 lg:hidden">AttendFlow</h1>

          <div className="flex-1"></div> {/* Spacer */}

          <div className="flex items-center gap-4">
            <button className="relative p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
              <div className="text-right hidden md:block">
                <p className="text-sm font-semibold text-gray-700">Admin User</p>
                <p className="text-xs text-gray-500">Administrator</p>
              </div>
              <img 
                src="https://ui-avatars.com/api/?name=Admin+User&background=6366f1&color=fff" 
                alt="Profile" 
                className="w-10 h-10 rounded-full border-2 border-white shadow-sm"
              />
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-6 overflow-y-auto">
          <div className="max-w-7xl mx-auto">
            {renderContent()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
