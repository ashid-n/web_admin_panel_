import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createPortal } from 'react-dom';
import { Search, Plus, Filter, Trash2, Edit, User, GraduationCap, X, Check } from 'lucide-react';
import api from '../lib/api';

// Simple Portal Component
const ModalPortal = ({ children }) => createPortal(children, document.body);

const UserManagement = () => {
  const [activeTab, setActiveTab] = useState('students'); // 'students' | 'faculty'
  const [searchTerm, setSearchTerm] = useState('');
  const [users, setUsers] = useState([]);
  const [facultyMappings, setFacultyMappings] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editUserId, setEditUserId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    course: '',
    batch: '',
    department: '',
    designation: ''
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      // Fetch users first
      const userRes = await api.get('/users');
      setUsers(userRes.data || []);
      
      // Fetch mappings separately so it doesn't block users if it fails
      try {
        const mapRes = await api.get('/academic/faculty-assignment');
        setFacultyMappings(mapRes.data || []);
      } catch (mapErr) {
        console.warn('Faculty mappings could not be loaded:', mapErr);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(user => 
    (activeTab === 'students' 
      ? user.role?.toLowerCase() === 'student' 
      : user.role?.toLowerCase() === 'faculty') &&
    user.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      course: '',
      batch: '',
      department: '',
      designation: ''
    });
  };

  const handleOpenModal = () => {
    resetForm();
    setEditUserId(null);
    setIsModalOpen(true);
  };

  const handleEdit = (user) => {
    setFormData({
      name: user.name || '',
      email: user.email || '',
      course: user.course || '',
      batch: user.batch || '',
      department: user.department || '',
      designation: user.designation || ''
    });
    setEditUserId(user.id);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await api.delete(`/users/${id}`);
        fetchUsers();
      } catch (error) {
        console.error('Error deleting user:', error);
        alert('Failed to delete user');
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const payload = {
        ...formData,
        role: activeTab === 'students' ? 'student' : 'faculty',
        // Clear irrelevant fields based on role
        ...(activeTab === 'students' 
            ? { department: null, designation: null } 
            : { course: null, batch: null })
      };

      if (editUserId) {
        await api.put(`/users/${editUserId}`, payload);
      } else {
        await api.post('/users', payload);
      }
      await fetchUsers();
      setIsModalOpen(false);
      resetForm();
    } catch (error) {
      console.error('Error creating/updating user:', error);
      const errorMessage = error.response?.data?.error || error.message || 'Failed to save user';
      alert(`Error: ${errorMessage}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleSelectAll = () => {
    if (selectedUsers.length === filteredUsers.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(filteredUsers.map(u => u.id));
    }
  };

  const toggleSelectUser = (id) => {
    setSelectedUsers(prev => 
      prev.includes(id) ? prev.filter(uid => uid !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-6 relative">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
          <p className="text-gray-500 text-sm mt-1">Manage student and faculty records</p>
        </div>
        <button 
          onClick={handleOpenModal}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/30"
        >
          <Plus className="w-4 h-4" />
          <span>Add New {activeTab === 'students' ? 'Student' : 'Faculty'}</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row justify-between gap-4">
          <div className="flex gap-2 p-1 bg-gray-100 rounded-xl w-fit">
            <button
              onClick={() => setActiveTab('students')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'students' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              Students
            </button>
            <button
              onClick={() => setActiveTab('faculty')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'faculty' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <User className="w-4 h-4" />
              Faculty
            </button>
          </div>
          
           <div className="flex gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 w-64"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-semibold">
              <tr>
                <th className="px-6 py-4 w-10">
                  <input 
                    type="checkbox" 
                    checked={filteredUsers.length > 0 && selectedUsers.length === filteredUsers.length}
                    onChange={toggleSelectAll}
                    className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 transition-all cursor-pointer"
                  />
                </th>
                <th className="px-6 py-4">Name</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">{activeTab === 'students' ? 'Course' : 'Department'}</th>
                <th className="px-6 py-4">{activeTab === 'students' ? 'Batch' : 'Designation'}</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                 <tr><td colSpan="6" className="text-center py-10">Loading users...</td></tr>
              ) : filteredUsers.length === 0 ? (
                 <tr><td colSpan="6" className="text-center py-10">No records found.</td></tr>
              ) : (
                filteredUsers.map((user, index) => (
                  <motion.tr 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    key={user.id} 
                    className={`hover:bg-gray-50/50 transition-colors ${selectedUsers.includes(user.id) ? 'bg-blue-50/30' : ''}`}
                  >
                    <td className="px-6 py-4">
                      <input 
                        type="checkbox" 
                        checked={selectedUsers.includes(user.id)}
                        onChange={() => toggleSelectUser(user.id)}
                        className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 transition-all cursor-pointer"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-500 flex items-center justify-center text-white text-xs font-bold">
                          {user.name?.charAt(0)}
                        </div>
                        <span className="font-medium text-gray-900">{user.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-500 text-sm">{user.email}</td>
                    <td className="px-6 py-4 text-gray-500 text-sm">
                      {activeTab === 'students' ? user.course : user.department}
                    </td>
                    <td className="px-6 py-4 text-gray-500 text-sm">
                      {activeTab === 'students' ? (
                        user.batch
                      ) : (
                        <div className="flex flex-wrap gap-1">
                          {facultyMappings
                            .filter(m => m.faculty_id === user.id)
                            .map(m => (
                              <span key={m.id} className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-purple-50 text-purple-600 text-[10px] font-bold border border-purple-100">
                                {m.subject?.name} ({m.semester})
                              </span>
                            ))
                          }
                          {facultyMappings.filter(m => m.faculty_id === user.id).length === 0 && (
                            <span className="text-gray-400 italic">No assignments</span>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">
                        {user.status || 'Active'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button 
                          onClick={() => handleEdit(user)}
                          className="p-1.5 hover:bg-blue-50 text-blue-600 rounded-lg transition-colors"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(user.id)}
                          className="p-1.5 hover:bg-red-50 text-red-600 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add User Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <>
            {/* Portal the modal to body to avoid z-index/transform issues */}
            {document.body && (
              <ModalPortal>
                {/* Backdrop and Flex Container */}
                <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6">
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setIsModalOpen(false)}
                    className="absolute inset-0 bg-black/20 backdrop-blur-sm"
                  />
                  
                  {/* Modal Content */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    className="relative w-full max-w-md bg-white rounded-2xl shadow-xl max-h-full overflow-y-auto flex flex-col"
                  >
                    <div className="flex justify-between items-center p-6 border-b border-gray-100">
                    <h3 className="text-lg font-bold text-gray-900">
                      {editUserId ? 'Edit' : 'Add New'} {activeTab === 'students' ? 'Student' : 'Faculty'}
                    </h3>
                    <button 
                      onClick={() => setIsModalOpen(false)}
                      className="p-1 hover:bg-gray-100 rounded-full text-gray-500 transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                   <div className="p-6">
                      <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                          <input
                            type="text"
                            required
                            value={formData.name}
                            onChange={(e) => setFormData({...formData, name: e.target.value})}
                            className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                            placeholder="John Doe"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                          <input
                            type="email"
                            required
                            value={formData.email}
                            onChange={(e) => setFormData({...formData, email: e.target.value})}
                            className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                            placeholder="john@example.com"
                          />
                        </div>

                        {activeTab === 'students' ? (
                          <>
                                <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Course / Program</label>
                              <select
                                required
                                value={formData.course}
                                onChange={(e) => setFormData({...formData, course: e.target.value})}
                                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
                              >
                                <option value="">Select Course</option>
                                <option value="Computer Science (CS)">Computer Science (CS)</option>
                                <option value="Artificial Intelligence (AD)">Artificial Intelligence (AD)</option>
                                <option value="Mechanical Engineering (ME)">Mechanical Engineering (ME)</option>
                                <option value="Civil Engineering (CIVIL)">Civil Engineering (CIVIL)</option>
                                <option value="Electronics & Communication (EC)">Electronics & Communication (EC)</option>
                                <option value="Electrical Engineering (EE)">Electrical Engineering (EE)</option>
                                <option value="Information Technology (IT)">Information Technology (IT)</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Batch / Year</label>
                              <select
                                required
                                value={formData.batch}
                                onChange={(e) => setFormData({...formData, batch: e.target.value})}
                                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
                              >
                                <option value="">Select Batch</option>
                                <option value="2020-2024">2020-2024</option>
                                <option value="2021-2025">2021-2025</option>
                                <option value="2022-2026">2022-2026</option>
                                <option value="2023-2027">2023-2027</option>
                                <option value="2024-2028">2024-2028</option>
                                <option value="2025-2029">2025-2029</option>
                              </select>
                            </div>
                          </>
                        ) : (
                          <>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                              <select
                                required
                                value={formData.department}
                                onChange={(e) => setFormData({...formData, department: e.target.value})}
                                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
                              >
                                <option value="">Select Department</option>
                                <option value="Computer Science (CS)">Computer Science (CS)</option>
                                <option value="Artificial Intelligence (AD)">Artificial Intelligence (AD)</option>
                                <option value="Machine Learning (ML)">Machine Learning (ML)</option>
                                <option value="Mechanical Engineering (ME)">Mechanical Engineering (ME)</option>
                                <option value="Civil Engineering (CIVIL)">Civil Engineering (CIVIL)</option>
                                <option value="Electronics & Communication (EC)">Electronics & Communication (EC)</option>
                                <option value="Information Technology (IT)">Information Technology (IT)</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Designation</label>
                              <select
                                required
                                value={formData.designation}
                                onChange={(e) => setFormData({...formData, designation: e.target.value})}
                                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
                              >
                                <option value="">Select Designation</option>
                                <option value="Professor">Professor</option>
                                <option value="Associate Professor">Associate Professor</option>
                                <option value="Assistant Professor">Assistant Professor</option>
                                <option value="Head of Department (HOD)">Head of Department (HOD)</option>
                                <option value="Lecturer">Lecturer</option>
                                <option value="Visiting Faculty">Visiting Faculty</option>
                              </select>
                            </div>
                          </>
                        )}

                        <div className="pt-4 flex gap-3">
                          <button
                            type="button"
                            onClick={() => setIsModalOpen(false)}
                            className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 font-medium transition-colors"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={isSubmitting}
                            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors shadow-lg shadow-blue-500/30 disabled:opacity-50 flex items-center justify-center gap-2"
                          >
                            {isSubmitting ? (
                              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                              <>
                                <Check className="w-4 h-4" />
                                Save Record
                              </>
                            )}
                          </button>
                        </div>
                      </form>
                    </div>
                  </motion.div>
                </div>
              </ModalPortal>
            )}
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UserManagement;
