import React, { useState } from 'react';
import { User, AttendanceRecord, AttendanceStatus } from '../types';
import { getAttendanceInsights } from '../services/geminiService';
import { FileText, Sparkles, Download, Calendar } from 'lucide-react';
import ReactMarkdown from 'react-markdown'; // Assuming standard usage, but if not installed, I will render raw text nicely. 
// Since I can't guarantee external npm packages besides specified, I'll render the text in a pre-wrap div or simple paragraph split.

interface ReportsProps {
  users: User[];
  attendance: AttendanceRecord[];
}

const Reports: React.FC<ReportsProps> = ({ users, attendance }) => {
  const [range, setRange] = useState('7');
  const [loading, setLoading] = useState(false);
  const [aiInsight, setAiInsight] = useState<string | null>(null);

  const handleGenerateReport = async () => {
    setLoading(true);
    setAiInsight(null);
    
    // Filter attendance based on range (mock logic for range)
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - parseInt(range));
    
    const relevantRecords = attendance.filter(r => new Date(r.date) >= cutoffDate);
    
    const insight = await getAttendanceInsights(relevantRecords, users);
    setAiInsight(insight);
    setLoading(false);
  };

  const calculateStats = () => {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - parseInt(range));
    const relevantRecords = attendance.filter(r => new Date(r.date) >= cutoffDate);
    
    const totalRecords = relevantRecords.length;
    if (totalRecords === 0) return { attendanceRate: 0, lateRate: 0 };

    const present = relevantRecords.filter(r => r.status === AttendanceStatus.PRESENT).length;
    const late = relevantRecords.filter(r => r.status === AttendanceStatus.LATE).length;

    return {
      attendanceRate: Math.round(((present + late) / totalRecords) * 100),
      lateRate: Math.round((late / totalRecords) * 100),
      totalRecords
    };
  };

  const stats = calculateStats();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Attendance Reports</h2>
        <button className="flex items-center gap-2 bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors shadow-sm">
          <Download size={18} />
          Export CSV
        </button>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-8">
          <div className="flex items-center gap-4 w-full md:w-auto">
             <div className="bg-indigo-50 p-3 rounded-lg text-indigo-600">
               <Calendar size={24} />
             </div>
             <div>
               <label className="block text-sm font-medium text-gray-700 mb-1">Time Range</label>
               <select 
                value={range}
                onChange={(e) => setRange(e.target.value)}
                className="bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block w-48 p-2.5"
               >
                 <option value="7">Last 7 Days</option>
                 <option value="14">Last 14 Days</option>
                 <option value="30">Last 30 Days</option>
               </select>
             </div>
          </div>

          <div className="flex gap-8 text-center w-full md:w-auto justify-around md:justify-end">
            <div>
              <p className="text-sm text-gray-500 mb-1">Attendance Rate</p>
              <p className="text-3xl font-bold text-gray-900">{stats.attendanceRate}%</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">Late Arrivals</p>
              <p className="text-3xl font-bold text-yellow-600">{stats.lateRate}%</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">Records</p>
              <p className="text-3xl font-bold text-indigo-600">{stats.totalRecords}</p>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-100 pt-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
              <Sparkles className="text-indigo-500" size={20} />
              AI Insights
            </h3>
            <button
              onClick={handleGenerateReport}
              disabled={loading}
              className={`px-4 py-2 rounded-lg text-white font-medium transition-all shadow-sm flex items-center gap-2
                ${loading ? 'bg-indigo-400 cursor-wait' : 'bg-indigo-600 hover:bg-indigo-700'}`}
            >
              {loading ? (
                <>Analyzing data...</>
              ) : (
                <>Generate Analysis</>
              )}
            </button>
          </div>

          <div className="bg-slate-50 rounded-xl p-6 border border-slate-200 min-h-[200px]">
            {aiInsight ? (
              <div className="prose prose-indigo max-w-none text-gray-700 whitespace-pre-line">
                {/* Simple rendering for the text response */}
                {aiInsight}
              </div>
            ) : loading ? (
              <div className="flex flex-col items-center justify-center h-40 text-gray-400">
                <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
                <p>Gemini is analyzing attendance patterns...</p>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-40 text-gray-400">
                <FileText size={48} className="mb-2 opacity-20" />
                <p>Click "Generate Analysis" to get an AI-powered summary of the selected data.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
