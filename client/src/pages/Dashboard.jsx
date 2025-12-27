import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, UserCheck, DollarSign, Calendar } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../lib/api';

const StatCard = ({ title, value, change, icon: Icon, color }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow"
  >
    <div className="flex items-center justify-between mb-4">
      <div className={`p-3 rounded-xl ${color}`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      <span className={`text-sm font-medium ${change >= 0 ? 'text-emerald-600' : 'text-red-600'} bg-gray-50 px-2 py-1 rounded-lg`}>
        {change > 0 && '+'}{change}%
      </span>
    </div>
    <h3 className="text-gray-500 text-sm font-medium">{title}</h3>
    <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
  </motion.div>
);

const data = [
  { name: 'Mon', students: 4000, fee: 2400 },
  { name: 'Tue', students: 3000, fee: 1398 },
  { name: 'Wed', students: 2000, fee: 9800 },
  { name: 'Thu', students: 2780, fee: 3908 },
  { name: 'Fri', students: 1890, fee: 4800 },
  { name: 'Sat', students: 2390, fee: 3800 },
  { name: 'Sun', students: 3490, fee: 4300 },
];

const Dashboard = () => {
  const [stats, setStats] = useState({
    students: 0,
    faculty: 0,
    fee: 45231, // Placeholder
    events: 0
  });
  const [recentEvents, setRecentEvents] = useState([]);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      // Fetch Users
      const userResponse = await api.get('/users');
      const users = userResponse.data || [];
      
      const studentCount = users.filter(u => u.role === 'student').length;
      const facultyCount = users.filter(u => u.role === 'faculty').length;

      // Fetch Events
      const eventResponse = await fetch('http://localhost:5000/api/events');
      if (!eventResponse.ok) throw new Error('Failed to fetch events');
      const events = await eventResponse.json();

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const upcomingEvents = events
        .filter(e => new Date(e.date) >= today)
        .sort((a, b) => new Date(a.date) - new Date(b.date));

      setStats(prev => ({
        ...prev,
        students: studentCount,
        faculty: facultyCount,
        events: upcomingEvents.length
      }));

      setRecentEvents(upcomingEvents.slice(0, 4));
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
          <p className="text-gray-500 text-sm mt-1">Welcome back, Admin</p>
        </div>
        <div className="flex gap-3">
          <button className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 text-sm font-medium transition-colors">
            Download Report
          </button>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium transition-colors shadow-lg shadow-blue-500/30">
            View Analytics
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Students" 
          value={stats.students} 
          change={12.5} 
          icon={Users} 
          color="bg-blue-500" 
        />
        <StatCard 
          title="Total Faculty" 
          value={stats.faculty} 
          change={-2.1} 
          icon={UserCheck} 
          color="bg-purple-500" 
        />
        <StatCard 
          title="Fee Collection" 
          value={`$${stats.fee.toLocaleString()}`} 
          change={8.4} 
          icon={DollarSign} 
          color="bg-emerald-500" 
        />
        <StatCard 
          title="Events Active" 
          value={stats.events} 
          change={0} 
          icon={Calendar} 
          color="bg-orange-500" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 mb-6">Attendance & Fee Overview</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorStudents" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorFee" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
                <CartesianGrid vertical={false} stroke="#f3f4f6" />
                <Tooltip />
                <Area type="monotone" dataKey="students" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorStudents)" />
                <Area type="monotone" dataKey="fee" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorFee)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 mb-6">Upcoming Events</h3>
          <div className="space-y-4">
            {recentEvents.length > 0 ? (
              recentEvents.map((event) => {
                const eventDate = new Date(event.date);
                const day = eventDate.getDate();
                const month = eventDate.toLocaleString('default', { month: 'short' }).toUpperCase();
                
                return (
                  <div key={event.id} className="flex gap-4 p-3 hover:bg-gray-50 rounded-xl transition-colors cursor-pointer group">
                    <div className="flex-shrink-0 w-10 h-10 bg-blue-50 group-hover:bg-blue-100 rounded-lg flex flex-col items-center justify-center text-blue-600 font-bold transition-colors">
                      <span className="text-[10px] leading-none">{month}</span>
                      <span className="text-sm leading-none">{day}</span>
                    </div>
                    <div className="overflow-hidden">
                      <h4 className="text-sm font-semibold text-gray-900 truncate">{event.title}</h4>
                      <p className="text-xs text-gray-500 mt-1 truncate">{event.location}</p>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="p-8 text-center text-gray-400">
                <Calendar className="w-8 h-8 mx-auto mb-2 opacity-20" />
                <p className="text-sm">No upcoming events</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
