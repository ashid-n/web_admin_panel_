import { useState, useEffect, useRef } from 'react';
import { Calendar, MapPin, QrCode, Ticket, Plus, X, Upload, Trash2, Edit2, Loader2 } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../lib/supabaseClient';

const EventManagement = () => {
    const [events, setEvents] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [showQR, setShowQR] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [selectedId, setSelectedId] = useState(null);
    const fileInputRef = useRef(null);

    const [formData, setFormData] = useState({
        title: '',
        date: '',
        location: '',
        type: 'General',
        description: '',
        image_url: '',
    });


    useEffect(() => {
        fetchEvents();
    }, []);

    const fetchEvents = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/events?sort=asc');
            if (!response.ok) throw new Error('Failed to fetch events');
            const data = await response.json();
            // Sort locally as well to be sure
            const sorted = [...(data || [])].sort((a, b) => new Date(a.date) - new Date(b.date));
            setEvents(sorted);
        } catch (error) {
            console.error('Error fetching events:', error.message);
            // Fallback mock if server down
            const mocks = [
                { id: 1, title: 'Annual Tech Symposium', date: '2024-03-15', location: 'Main Auditorium', type: 'Academic', status: 'Upcoming', description: 'Biggest tech fest', code: 'TECH2024', image_url: '' },
                { id: 2, title: 'Sports Day 2024', date: '2024-12-20', location: 'Sports Complex', type: 'Sports', status: 'Planning', description: 'Athletics and more', code: 'SPORTS2024', image_url: '' },
            ];
            setEvents(mocks.sort((a, b) => new Date(a.date) - new Date(b.date)));
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'No date set';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            weekday: 'short',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };


    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        try {
            setUploading(true);
            
            // Create FormData and send to backend
            const formData = new FormData();
            formData.append('file', file);

            const response = await fetch('http://localhost:5000/api/upload/image', {
                method: 'POST',
                body: formData
            });

            if (!response.ok) {
                const errorData = await response.json();
                const errorMessage = errorData.instruction 
                    ? `${errorData.error}\n\nACTION REQUIRED:\n${errorData.instruction}` 
                    : (errorData.error || 'Upload failed');
                throw new Error(errorMessage);
            }

            const data = await response.json();
            setFormData(prev => ({ ...prev, image_url: data.url }));
        } catch (error) {
            console.error('Upload error:', error.message);
            alert(error.message);
        } finally {
            setUploading(false);
        }

    };

    const handleCreateOrUpdate = async (e) => {
        e.preventDefault();
        try {
            const url = isEditing 
                ? `http://localhost:5000/api/events/${selectedId}` 
                : 'http://localhost:5000/api/events';
            
            const method = isEditing ? 'PUT' : 'POST';
            
            const eventData = {
                ...formData,
                status: 'Upcoming',
                qr_code_data: isEditing ? undefined : `EVENT-${Math.floor(Math.random() * 1000)}`
            };

            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(eventData)
            });

            if (!response.ok) {
                const err = await response.json();
                throw new Error(err.error || 'Failed to save event');
            }

            const savedEvent = await response.json();
            
            if (isEditing) {
                setEvents(events.map(event => event.id === selectedId ? savedEvent : event));
            } else {
                setEvents([savedEvent, ...events]);
            }
            
            closeModal();
        } catch (error) {
            console.error('Error saving event detail:', error);
            alert(`Error saving event: ${error.message}`);
        }
    };

    const openEditModal = (event) => {
        setFormData({
            title: event.title,
            date: event.date,
            location: event.location,
            type: event.type,
            description: event.description || '',
            image_url: event.image_url || '',
        });
        setSelectedId(event.id);
        setIsEditing(true);
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setIsEditing(false);
        setSelectedId(null);
        setFormData({ title: '', date: '', location: '', type: 'General', description: '', image_url: '' });
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this event?')) return;
        try {
            const response = await fetch(`http://localhost:5000/api/events/${id}`, {
                method: 'DELETE'
            });

            if (!response.ok) throw new Error('Failed to delete event');
            
            setEvents(events.filter(e => e.id !== id));
        } catch (error) {
            console.error('Delete error:', error.message);
            alert(`Error deleting event: ${error.message}`);
        }
    };


    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Event Management</h1>
                    <p className="text-gray-500 text-sm mt-1">Organize and track institutional events</p>
                </div>
                <button 
                    onClick={() => {
                        closeModal();
                        setShowModal(true);
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/30"
                >
                    <Plus className="w-4 h-4" />
                    <span>Create Event</span>
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {events.map((event) => (
                    <div key={event.id} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow group relative flex flex-col">
                        <div className="h-44 bg-gray-100 rounded-xl mb-4 relative overflow-hidden group-hover:opacity-90 transition-opacity">
                            {event.image_url ? (
                                <img src={event.image_url} alt={event.title} className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-300 bg-gray-50">
                                    <Upload className="w-8 h-8 opacity-20" />
                                </div>
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-end p-4">
                                <span className="text-white font-medium bg-white/20 backdrop-blur-md px-2.5 py-1 rounded-lg text-xs">
                                    {event.type}
                                </span>
                            </div>
                        </div>
                        
                        <div className="flex justify-between items-start mb-2">
                            <h3 className="text-lg font-bold text-gray-900 group-hover:text-blue-600 transition-colors flex-1 truncate">{event.title}</h3>
                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity ml-2">
                                <button onClick={() => openEditModal(event)} className="p-1.5 text-gray-400 hover:text-blue-600 rounded-md">
                                    <Edit2 className="w-4 h-4" />
                                </button>
                                <button onClick={() => handleDelete(event.id)} className="p-1.5 text-gray-400 hover:text-red-600 rounded-md">
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        <div className="space-y-2 text-sm text-gray-500 mb-4 flex-1">
                            <div className="flex items-center gap-2">
                                <Calendar className="w-4 h-4" />
                                <span>{formatDate(event.date)}</span>
                            </div>

                            <div className="flex items-center gap-2">
                                <MapPin className="w-4 h-4" />
                                <span>{event.location}</span>
                            </div>
                            {event.description && (
                                <p className="text-gray-600 line-clamp-2 mt-2 italic text-xs">
                                    "{event.description}"
                                </p>
                            )}
                        </div>


                        
                        <div className="flex gap-2">
                            <button 
                                onClick={() => openEditModal(event)}
                                className="flex-1 flex items-center justify-center gap-2 py-2 bg-gray-50 hover:bg-gray-100 rounded-lg text-sm font-medium transition-colors"
                            >
                                <Ticket className="w-4 h-4" />
                                Manage
                            </button>
                            <button 
                                onClick={() => setShowQR(event)}
                                className="flex-1 flex items-center justify-center gap-2 py-2 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg text-sm font-medium transition-colors"
                            >
                                <QrCode className="w-4 h-4" />
                                QR Code
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Create/Edit Event Modal */}
            <AnimatePresence>
                {showModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div 
                            initial={{ opacity: 0 }} 
                            animate={{ opacity: 1 }} 
                            exit={{ opacity: 0 }}
                            onClick={closeModal}
                            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                        />
                        <motion.div 
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            className="relative bg-white rounded-3xl p-8 w-full max-w-lg shadow-2xl overflow-y-auto max-h-[90vh]"
                        >
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-xl font-bold text-gray-900">{isEditing ? 'Update Event' : 'Create New Event'}</h2>
                                <button onClick={closeModal} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            <form onSubmit={handleCreateOrUpdate} className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1 col-span-2">
                                        <label className="text-xs font-bold text-gray-500 uppercase">Event Title</label>
                                        <input required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500/20 outline-none" placeholder="e.g. Science Fair" />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-gray-500 uppercase">Date</label>
                                        <input type="date" required value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500/20 outline-none" />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-gray-500 uppercase">Type</label>
                                        <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500/20 outline-none">
                                            <option>General</option>
                                            <option>Academic</option>
                                            <option>Sports</option>
                                            <option>Social</option>
                                        </select>
                                    </div>
                                    <div className="space-y-1 col-span-2">
                                        <label className="text-xs font-bold text-gray-500 uppercase">Location</label>
                                        <input required value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500/20 outline-none" placeholder="Auditorium B" />
                                    </div>
                                    <div className="space-y-1 col-span-2">
                                        <label className="text-xs font-bold text-gray-500 uppercase">Description</label>
                                        <textarea 
                                            rows="3" 
                                            value={formData.description} 
                                            onChange={e => setFormData({...formData, description: e.target.value})} 
                                            className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500/20 outline-none resize-none" 
                                            placeholder="Event details..." 
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-gray-500 uppercase">Poster / Image</label>
                                    <input 
                                        type="file" 
                                        accept="image/*" 
                                        className="hidden" 
                                        ref={fileInputRef} 
                                        onChange={handleFileUpload}
                                    />
                                    <div 
                                        onClick={() => fileInputRef.current.click()}
                                        className="w-full h-32 border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center text-gray-400 hover:border-blue-400 hover:bg-blue-50/10 cursor-pointer transition-all relative overflow-hidden"
                                    >
                                        {uploading ? (
                                            <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
                                        ) : formData.image_url ? (
                                            <img src={formData.image_url} alt="Preview" className="w-full h-full object-cover" />
                                        ) : (
                                            <>
                                                <Upload className="w-6 h-6 mb-2" />
                                                <span className="text-xs font-medium">Click to upload image</span>
                                            </>
                                        )}
                                    </div>
                                </div>
                                <button 
                                    disabled={uploading}
                                    className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-500/30 hover:bg-blue-700 transition-colors mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {uploading ? 'Uploading...' : isEditing ? 'Update Event' : 'Create Event'}
                                </button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* QR Code Modal */}
            <AnimatePresence>
                {showQR && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowQR(null)} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
                        <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative bg-white rounded-3xl p-8 w-full max-w-sm shadow-2xl flex flex-col items-center">
                            <h2 className="text-xl font-bold text-gray-900 mb-2 truncate w-full text-center">{showQR.title}</h2>
                            <p className="text-sm text-gray-500 mb-6 font-mono bg-gray-50 px-3 py-1 rounded-full uppercase tracking-widest">{showQR.code || showQR.qr_code_data}</p>
                            
                            <div className="p-6 bg-white border-8 border-gray-50 rounded-3xl shadow-inner mb-6">
                                <QRCodeCanvas value={showQR.code || showQR.qr_code_data} size={200} level="H" includeMargin={true} />
                            </div>
                            
                            <button onClick={() => setShowQR(null)} className="w-full py-3 bg-gray-900 text-white rounded-xl font-bold transition-transform hover:scale-[1.02] active:scale-[0.98]">
                                Done
                            </button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};


export default EventManagement;


