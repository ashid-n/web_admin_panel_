import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, BookOpen, Clock, FileText, CheckCircle, XCircle, Plus, List, Map, CalendarDays, User, Trash2, Loader2 } from 'lucide-react';
import api from '../lib/api';

const AcademicManagement = () => {
    const [activeTab, setActiveTab] = useState('timetable');
    const [timetable, setTimetable] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [exams, setExams] = useState([]);
    const [calendar, setCalendar] = useState([]);
    

    const tabs = [
        { id: 'timetable', label: 'Timetable Approvals', icon: Clock },
        { id: 'subjects', label: 'Subjects & Mapping', icon: BookOpen },
        { id: 'faculty', label: 'Faculty List', icon: User },
        { id: 'exams', label: 'Exam Schedule', icon: FileText },
        { id: 'calendar', label: 'Academic Calendar', icon: CalendarDays },
    ];

    const [faculty, setFaculty] = useState([]);
    const [facultyMappings, setFacultyMappings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showMappingModal, setShowMappingModal] = useState(false);
    const [mappingForm, setMappingForm] = useState({ faculty_id: '', subject_id: '', semester: '', period: '' });
    const [submitting, setSubmitting] = useState(false);

    const [showSubjectModal, setShowSubjectModal] = useState(false);
    const [subjectForm, setSubjectForm] = useState({ name: '', code: '', department: '', semester: '' });
    const [addingSubject, setAddingSubject] = useState(false);
    const [editingSubjectId, setEditingSubjectId] = useState(null);

    // Filter states
    const [filterSemester, setFilterSemester] = useState('');
    const [filterDepartment, setFilterDepartment] = useState('');

    useEffect(() => {
        fetchAllData();
    }, []);

    const fetchAllData = async () => {
        try {
            setLoading(true);
            
            // Helper to fetch data safely
            const safeFetch = async (url, setter) => {
                try {
                    const res = await api.get(url);
                    setter(res.data || []);
                } catch (err) {
                    console.warn(`Failed to fetch ${url}:`, err);
                    setter([]);
                }
            };

            await Promise.all([
                safeFetch('/academic/timetable', setTimetable),
                safeFetch('/academic/subjects', setSubjects),
                safeFetch('/academic/exams', setExams),
                safeFetch('/academic/calendar', setCalendar),
                safeFetch('/academic/faculty-assignment', setFacultyMappings),
                api.get('/users').then(res => {
                    const users = res.data || [];
                    setFaculty(users.filter(u => u.role?.toLowerCase() === 'faculty'));
                }).catch(err => {
                    console.error('Failed to fetch faculty list:', err);
                    setFaculty([]);
                })
            ]);
        } catch (error) {
            console.error('Unexpected error during data fetch:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAssign = async (e) => {
        e.preventDefault();
        try {
            setSubmitting(true);
            const response = await api.post('/academic/faculty-assignment', mappingForm);
            setFacultyMappings(prev => [...prev, response.data]);
            setShowMappingModal(false);
            setMappingForm({ faculty_id: '', subject_id: '', semester: '', period: '' });
        } catch (error) {
            alert('Failed to assign subject: ' + error.message);
        } finally {
            setSubmitting(false);
        }
    };

    const handleAddSubject = async (e) => {
        e.preventDefault();
        try {
            setAddingSubject(true);
            
            if (editingSubjectId) {
                // Update existing subject
                const response = await api.put(`/academic/subjects/${editingSubjectId}`, subjectForm);
                setSubjects(prev => prev.map(s => s.id === editingSubjectId ? response.data : s));
            } else {
                // Add new subject
                const response = await api.post('/academic/subjects', subjectForm);
                setSubjects(prev => [...prev, response.data]);
            }
            
            setShowSubjectModal(false);
            setSubjectForm({ name: '', code: '', department: '', semester: '' });
            setEditingSubjectId(null);
        } catch (error) {
            alert('Failed to save subject: ' + error.message);
        } finally {
            setAddingSubject(false);
        }
    };

    const handleEditSubject = (subject) => {
        setSubjectForm({
            name: subject.name,
            code: subject.code,
            department: subject.department || '',
            semester: subject.semester || ''
        });
        setEditingSubjectId(subject.id);
        setShowSubjectModal(true);
    };

    const handleAddNewSubject = () => {
        setSubjectForm({ name: '', code: '', department: '', semester: '' });
        setEditingSubjectId(null);
        setShowSubjectModal(true);
    };

    const handleDeleteAssignment = async (id) => {
        if (!window.confirm('Remove this assignment?')) return;
        try {
            await api.delete(`/academic/faculty-assignment/${id}`);
            setFacultyMappings(prev => prev.filter(m => m.id !== id));
        } catch (error) {
            alert('Deletion failed');
        }
    };

    const handleApprove = (id) => {
        setTimetable(prev => prev.map(item => item.id === id ? { ...item, status: 'Approved' } : item));
    };

    const handleReject = (id) => {
        setTimetable(prev => prev.map(item => item.id === id ? { ...item, status: 'Rejected' } : item));
    };

    const renderTimetable = () => (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <table className="w-full text-left">
                <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                        <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Faculty / Subject</th>
                        <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Schedule</th>
                        <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Status</th>
                        <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {timetable.map((item) => (
                        <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                            <td className="px-6 py-4">
                                <div className="font-semibold text-gray-900">{item.subjects?.name || item.subject}</div>
                                <div className="text-sm text-gray-500">{item.faculty?.name || item.faculty}</div>
                            </td>
                            <td className="px-6 py-4">
                                <div className="text-sm font-medium text-gray-700">{item.day}</div>
                                <div className="text-xs text-gray-500">{item.time}</div>
                            </td>
                            <td className="px-6 py-4">
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                    item.status === 'Approved' ? 'bg-green-100 text-green-800' : 
                                    item.status === 'Rejected' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                                }`}>
                                    {item.status}
                                </span>
                            </td>
                            <td className="px-6 py-4 text-right">
                                {item.status === 'Pending' && (
                                    <div className="flex justify-end gap-2">
                                        <button onClick={() => handleApprove(item.id)} className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition-colors">
                                            <CheckCircle className="w-5 h-5" />
                                        </button>
                                        <button onClick={() => handleReject(item.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                                            <XCircle className="w-5 h-5" />
                                        </button>
                                    </div>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );

    const renderSubjects = () => {
        // Filter subjects based on semester and department
        const filteredSubjects = subjects.filter(s => {
            const semesterMatch = !filterSemester || s.semester === filterSemester;
            const departmentMatch = !filterDepartment || s.department === filterDepartment;
            return semesterMatch && departmentMatch;
        });

        return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-gray-900 flex items-center gap-2">
                        <List className="w-5 h-5 text-blue-500" />
                        Subjects List
                    </h3>
                    <button 
                        onClick={handleAddNewSubject}
                        className="text-sm py-1.5 px-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 shadow-lg shadow-blue-500/20"
                    >
                        <Plus className="w-4 h-4" /> Add Subject
                    </button>
                </div>
                
                {/* Filter Controls */}
                <div className="flex gap-3 mb-4">
                    <select 
                        value={filterSemester}
                        onChange={e => setFilterSemester(e.target.value)}
                        className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                    >
                        <option value="">All Semesters</option>
                        {['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'].map(s => (
                            <option key={s} value={s}>{s} Semester</option>
                        ))}
                    </select>
                    <select 
                        value={filterDepartment}
                        onChange={e => setFilterDepartment(e.target.value)}
                        className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                    >
                        <option value="">All Departments</option>
                        <option value="Computer Science">Computer Science</option>
                        <option value="Electrical and Electronics">Electrical and Electronics</option>
                        <option value="Artificial Intelligence and Data Science">AI & Data Science</option>
                        <option value="Mechanical Engineering">Mechanical Engineering</option>
                        <option value="Civil Engineering">Civil Engineering</option>
                    </select>
                </div>

                <div className="space-y-3">
                    {filteredSubjects.length > 0 ? filteredSubjects.map(s => (
                        <div key={s.id} className="p-4 bg-gray-50 rounded-xl flex justify-between items-center transition-all hover:bg-gray-100/80">
                            <div>
                                <div className="font-semibold text-gray-900">{s.name}</div>
                                <div className="text-xs text-gray-500">{s.code} • {s.department || 'Institutional'}</div>
                            </div>
                            <button 
                                onClick={() => handleEditSubject(s)}
                                className="text-xs text-blue-600 font-medium hover:underline"
                            >
                                Edit
                            </button>
                        </div>
                    )) : (
                        <div className="p-8 text-center text-gray-400 italic text-sm">
                            {filterSemester || filterDepartment ? 'No subjects match the selected filters' : 'No subjects found'}
                        </div>
                    )}
                </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold text-gray-900 flex items-center gap-2">
                        <Map className="w-5 h-5 text-purple-500" />
                        Faculty Assignment
                    </h3>
                    <button 
                        onClick={() => setShowMappingModal(true)}
                        className="text-sm py-1.5 px-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2 shadow-lg shadow-purple-500/20"
                    >
                        <Plus className="w-4 h-4" /> Assign Faculty
                    </button>
                </div>
                <div className="space-y-3">
                    {facultyMappings.length > 0 ? facultyMappings.map(m => (
                        <div key={m.id} className="p-4 border border-gray-100 rounded-xl flex justify-between items-center group hover:border-purple-200 transition-all">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-purple-50 rounded-lg flex items-center justify-center text-purple-600">
                                    <User className="w-4 h-4" />
                                </div>
                                <div>
                                    <div className="font-semibold text-sm text-gray-900">{m.faculty?.name}</div>
                                    <div className="text-[10px] font-bold text-gray-400 uppercase tracking-tight flex items-center gap-2">
                                        <span className="text-purple-600">{m.subject?.name}</span>
                                        <span className="w-1 h-1 bg-gray-300 rounded-full" />
                                        <span className="text-blue-600">{m.semester} Sem</span>
                                    </div>
                                </div>
                            </div>
                            <button 
                                onClick={() => handleDeleteAssignment(m.id)}
                                className="p-2 text-gray-300 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                    )) : (
                        <div className="p-12 border border-dashed border-gray-100 rounded-2xl flex flex-col items-center justify-center text-gray-400 text-sm">
                            <Map className="w-8 h-8 mb-2 opacity-10" />
                            <p>No teacher-subject links created yet.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
        );
    };

    const renderExams = () => (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-gray-900">Manage Exam Schedule</h3>
                <button className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium">Post New Schedule</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {exams.map(e => (
                    <div key={e.id} className="p-4 border border-gray-100 rounded-xl hover:shadow-md transition-shadow">
                        <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center text-purple-600 mb-3">
                            <FileText className="w-5 h-5" />
                        </div>
                        <h4 className="font-bold text-gray-900">{e.subjects?.name || e.subject}</h4>
                        <p className="text-sm text-gray-500 mt-1">{e.date} @ {e.time}</p>
                        <p className="text-xs text-gray-400 mt-2">Location: {e.room}</p>
                    </div>
                ))}
            </div>
        </div>
    );

    const renderCalendar = () => (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
             <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-gray-900">Academic Calendar</h3>
                <button className="flex items-center gap-2 text-sm text-blue-600 font-semibold">
                    <Plus className="w-4 h-4" /> Add Event
                </button>
            </div>
            <div className="space-y-4">
                {calendar.map(item => (
                    <div key={item.id} className="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-xl transition-colors">
                        <div className={`w-2 h-10 rounded-full ${item.type === 'Holiday' ? 'bg-red-400' : 'bg-blue-400'}`} />
                        <div className="flex-1">
                            <div className="font-semibold text-gray-900">{item.event}</div>
                            <div className="text-sm text-gray-500">{item.date}</div>
                        </div>
                        <span className="text-xs font-bold text-gray-300 uppercase">{item.type}</span>
                    </div>
                ))}
            </div>
        </div>
    );

    const renderFacultyList = () => (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-50 flex justify-between items-center bg-gray-50/30">
                <h3 className="font-bold text-gray-900 flex items-center gap-2">
                    <User className="w-5 h-5 text-blue-500" />
                    College Faculty Members
                </h3>
                <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-lg">
                    {faculty.length} Teachers
                </span>
            </div>
            <table className="w-full text-left">
                <thead className="bg-gray-50/50">
                    <tr>
                        <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Faculty Name</th>
                        <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Current Assignments</th>
                        <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {faculty.map((f) => {
                        const assignments = facultyMappings.filter(m => m.faculty_id === f.id);
                        return (
                            <tr key={f.id} className="hover:bg-gray-50/50 transition-colors group">
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center text-blue-600 font-bold border border-blue-100">
                                            {f.name.charAt(0)}
                                        </div>
                                        <div>
                                            <div className="font-semibold text-gray-900">{f.name}</div>
                                            <div className="text-xs text-gray-400">{f.email}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex flex-wrap gap-2">
                                        {assignments.length > 0 ? assignments.map(a => (
                                            <div key={a.id} className="inline-flex flex-col gap-0.5 px-2 py-1 bg-purple-50 text-purple-600 rounded-lg text-xs font-medium border border-purple-100">
                                                <div className="flex items-center gap-1.5">
                                                    <span>{a.subject?.name}</span>
                                                    <button 
                                                        onClick={() => handleDeleteAssignment(a.id)}
                                                        className="hover:text-red-600 transition-colors"
                                                    >
                                                        <Trash2 className="w-3 h-3" />
                                                    </button>
                                                </div>
                                                <div className="text-[10px] text-purple-500/70">
                                                    {a.semester} Sem • {a.period || 'No time set'}
                                                </div>
                                            </div>
                                        )) : (
                                            <span className="text-xs text-gray-400 italic">No subjects assigned</span>
                                        )}
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <button 
                                        onClick={() => {
                                            setMappingForm({ ...mappingForm, faculty_id: f.id });
                                            setShowMappingModal(true);
                                        }}
                                        className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 group-hover:bg-blue-600 group-hover:text-white px-4 py-2 rounded-xl transition-all"
                                    >
                                        <Plus className="w-4 h-4" /> Assign Subject
                                    </button>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Academic Management</h1>
                    <p className="text-gray-500 text-sm mt-1">Admin control center for curricula and schedules</p>
                </div>
            </div>

            {/* Premium Tab Bar */}
            <div className="flex gap-2 p-1 bg-gray-100/80 rounded-2xl w-fit backdrop-blur-sm">
                {tabs.map((tab) => {
                    const Icon = tab.icon;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                                activeTab === tab.id
                                    ? 'bg-white text-blue-600 shadow-sm ring-1 ring-black/5'
                                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200/50'
                            }`}
                        >
                            <Icon className={`w-4 h-4 ${activeTab === tab.id ? 'text-blue-500' : ''}`} />
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            {/* Content Area */}
            <div className="transition-all duration-300">
                {activeTab === 'timetable' && renderTimetable()}
                {activeTab === 'subjects' && renderSubjects()}
                {activeTab === 'faculty' && renderFacultyList()}
                {activeTab === 'exams' && renderExams()}
                {activeTab === 'calendar' && renderCalendar()}
            </div>
            {/* Modal for Mapping */}
            <AnimatePresence>
                {showMappingModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowMappingModal(false)} 
                            className="absolute inset-0 bg-black/50 backdrop-blur-sm" 
                        />
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="relative bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl border border-gray-100"
                        >
                            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                                <Plus className="w-5 h-5 text-purple-500" />
                                Assign Subject to Faculty
                            </h2>
                            <form onSubmit={handleAssign} className="space-y-4">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Select Faculty</label>
                                    <select 
                                        required
                                        value={mappingForm.faculty_id}
                                        onChange={e => setMappingForm({ ...mappingForm, faculty_id: e.target.value })}
                                        className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-purple-500/20 outline-none transition-all"
                                    >
                                        <option value="">Choose Teacher...</option>
                                        {faculty.map(f => (
                                            <option key={f.id} value={f.id}>{f.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Select Subject</label>
                                    <select 
                                        required
                                        value={mappingForm.subject_id}
                                        onChange={e => setMappingForm({ ...mappingForm, subject_id: e.target.value })}
                                        className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-purple-500/20 outline-none transition-all"
                                    >
                                        <option value="">Choose Subject...</option>
                                        {subjects.map(s => (
                                            <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Select Semester</label>
                                    <select 
                                        required
                                        value={mappingForm.semester}
                                        onChange={e => setMappingForm({ ...mappingForm, semester: e.target.value })}
                                        className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-purple-500/20 outline-none transition-all"
                                    >
                                        <option value="">Choose Semester...</option>
                                        {['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'].map(s => (
                                            <option key={s} value={s}>{s} Semester</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Time Slot</label>
                                    <select 
                                        required
                                        value={mappingForm.period}
                                        onChange={e => setMappingForm({ ...mappingForm, period: e.target.value })}
                                        className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-purple-500/20 outline-none transition-all"
                                    >
                                        <option value="">Choose Time Slot...</option>
                                        <option value="09:00-10:00 AM">09:00-10:00 AM</option>
                                        <option value="10:00-11:00 AM">10:00-11:00 AM</option>
                                        <option value="11:00-12:00 PM">11:00-12:00 PM</option>
                                        <option value="12:00-01:00 PM">12:00-01:00 PM</option>
                                        <option value="02:00-03:00 PM">02:00-03:00 PM</option>
                                        <option value="03:00-04:00 PM">03:00-04:00 PM</option>
                                    </select>
                                </div>
                                <button 
                                    disabled={submitting}
                                    className="w-full py-3.5 bg-purple-600 text-white rounded-2xl font-bold shadow-xl shadow-purple-500/30 hover:bg-purple-700 transition-all flex items-center justify-center gap-2 mt-4"
                                >
                                    {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Confirm Assignment'}
                                </button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Modal for Subjects */}
            <AnimatePresence>
                {showSubjectModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowSubjectModal(false)} 
                            className="absolute inset-0 bg-black/50 backdrop-blur-sm" 
                        />
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="relative bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl border border-gray-100"
                        >
                            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                                <Plus className="w-5 h-5 text-blue-500" />
                                {editingSubjectId ? 'Edit Subject' : 'Register New Subject'}
                            </h2>
                            <form onSubmit={handleAddSubject} className="space-y-4">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Subject Name</label>
                                    <input 
                                        required
                                        type="text"
                                        placeholder="e.g. Advanced Calculus"
                                        value={subjectForm.name}
                                        onChange={e => setSubjectForm({ ...subjectForm, name: e.target.value })}
                                        className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Subject Code</label>
                                    <input 
                                        required
                                        type="text"
                                        placeholder="e.g. MATH301"
                                        value={subjectForm.code}
                                        onChange={e => setSubjectForm({ ...subjectForm, code: e.target.value })}
                                        className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Department</label>
                                    <select 
                                        required
                                        value={subjectForm.department}
                                        onChange={e => setSubjectForm({ ...subjectForm, department: e.target.value })}
                                        className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                                    >
                                        <option value="">Choose Department...</option>
                                        <option value="Computer Science">Computer Science</option>
                                        <option value="Electrical and Electronics">Electrical and Electronics</option>
                                        <option value="Artificial Intelligence and Data Science">Artificial Intelligence and Data Science</option>
                                        <option value="Mechanical Engineering">Mechanical Engineering</option>
                                        <option value="Civil Engineering">Civil Engineering</option>
                                    </select>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Semester</label>
                                    <select 
                                        required
                                        value={subjectForm.semester}
                                        onChange={e => setSubjectForm({ ...subjectForm, semester: e.target.value })}
                                        className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                                    >
                                        <option value="">Choose Semester...</option>
                                        {['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'].map(s => (
                                            <option key={s} value={s}>{s} Semester</option>
                                        ))}
                                    </select>
                                </div>
                                <button 
                                    disabled={addingSubject}
                                    className="w-full py-3.5 bg-blue-600 text-white rounded-2xl font-bold shadow-xl shadow-blue-500/30 hover:bg-blue-700 transition-all flex items-center justify-center gap-2 mt-4"
                                >
                                    {addingSubject ? <Loader2 className="w-5 h-5 animate-spin" /> : (editingSubjectId ? 'Update Subject' : 'Register Subject')}
                                </button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AcademicManagement;

