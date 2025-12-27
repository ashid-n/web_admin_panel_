const supabase = require('../config/supabase');

// --- Subjects & Mapping ---
exports.getSubjects = async (req, res) => {
    try {
        const { data, error } = await supabase.from('subjects').select('*');
        if (error) throw error;
        
        // Map database column names to frontend field names
        const mappedData = (data || []).map(subject => ({
            id: subject.id,
            name: subject.subject_name,
            code: subject.subject_code,
            department: subject.department,
            semester: subject.semester
        }));
        
        res.status(200).json(mappedData);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.addSubject = async (req, res) => {
    const { name, code, department, semester } = req.body;
    try {
        const { data, error } = await supabase
            .from('subjects')
            .insert([{ 
                subject_name: name, 
                subject_code: code, 
                department: department,
                semester: semester
            }])
            .select();
            
        if (error) {
            console.log("FULL ERROR:", error);
            throw error;
        }
        
        console.log("Inserted:", data);
        
        // Map database column names to frontend field names
        const mappedData = {
            id: data[0].id,
            name: data[0].subject_name,
            code: data[0].subject_code,
            department: data[0].department,
            semester: data[0].semester
        };
        
        res.status(201).json(mappedData);
    } catch (error) {
        console.error('Error adding subject:', error);
        res.status(500).json({ error: error.message });
    }
};

exports.updateSubject = async (req, res) => {
    const { id } = req.params;
    const { name, code, department, semester } = req.body;
    try {
        const { data, error } = await supabase
            .from('subjects')
            .update({ 
                subject_name: name, 
                subject_code: code, 
                department: department,
                semester: semester
            })
            .eq('id', id)
            .select();
            
        if (error) {
            console.log("FULL ERROR:", error);
            throw error;
        }
        
        if (!data || data.length === 0) {
            return res.status(404).json({ error: 'Subject not found' });
        }
        
        // Map database column names to frontend field names
        const mappedData = {
            id: data[0].id,
            name: data[0].subject_name,
            code: data[0].subject_code,
            department: data[0].department,
            semester: data[0].semester
        };
        
        res.status(200).json(mappedData);
    } catch (error) {
        console.error('Error updating subject:', error);
        res.status(500).json({ error: error.message });
    }
};


exports.getMappings = async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('dept_subject_mapping')
            .select('*, departments(name), subjects(name, code)');
        if (error) throw error;
        res.status(200).json(data || []);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.addMapping = async (req, res) => {
    const { dept_id, subject_id } = req.body;
    try {
        const { data, error } = await supabase.from('dept_subject_mapping').insert([{ dept_id, subject_id }]).select();
        if (error) throw error;
        res.status(201).json(data[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// --- Timetable ---
exports.getTimetable = async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('timetables')
            .select('*, faculty:users(name), subjects(name)');
        if (error) throw error;
        res.status(200).json(data || []);
    } catch (error) {
        // Fallback mock
        res.status(200).json([
            { id: 1, faculty: { name: 'John Doe' }, subjects: { name: 'Math' }, day: 'Monday', start_time: '10:00', end_time: '11:00', status: 'Pending' }
        ]);
    }
};

exports.approveTimetable = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body; // Approved / Rejected
    try {
        const { data, error } = await supabase.from('timetables').update({ status }).eq('id', id).select();
        if (error) throw error;
        res.status(200).json(data[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// --- Exams ---
exports.getExams = async (req, res) => {
    try {
        const { data, error } = await supabase.from('exams').select('*, subjects(name)');
        if (error) throw error;
        res.status(200).json(data || []);
    } catch (error) {
        res.status(200).json([
            { id: 1, subjects: { name: 'Computer Science' }, date: '2024-01-15', time: '10:00', duration: '3h', room: 'Lab 1' }
        ]);
    }
};

exports.addExam = async (req, res) => {
    try {
        const { data, error } = await supabase.from('exams').insert([req.body]).select();
        if (error) throw error;
        res.status(201).json(data[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// --- Calendar ---
exports.getCalendar = async (req, res) => {
    try {
        const { data, error } = await supabase.from('academic_calendar').select('*');
        if (error) throw error;
        res.status(200).json(data || []);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.addCalendarEvent = async (req, res) => {
    try {
        const { data, error } = await supabase.from('academic_calendar').insert([req.body]).select();
        if (error) throw error;
        res.status(201).json(data[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// --- Faculty Assignment ---
exports.getFacultyAssignments = async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('faculty_subject_mapping')
            .select(`
                id,
                faculty_id,
                subject_id,
                semester,
                period,
                faculty:users!faculty_id(name),
                subject:subjects!subject_id(subject_name, subject_code)
            `);
        
        if (error) throw error;
        
        // Map database column names to frontend field names
        const mappedData = (data || []).map(mapping => ({
            id: mapping.id,
            faculty_id: mapping.faculty_id,
            subject_id: mapping.subject_id,
            semester: mapping.semester,
            period: mapping.period,
            faculty: mapping.faculty,
            subject: mapping.subject ? {
                name: mapping.subject.subject_name,
                code: mapping.subject.subject_code
            } : null
        }));
        
        res.status(200).json(mappedData);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.assignSubjectToFaculty = async (req, res) => {
    const { faculty_id, subject_id, semester, period } = req.body;
    try {
        const { data, error } = await supabase
            .from('faculty_subject_mapping')
            .insert([{ faculty_id, subject_id, semester, period }])
            .select(`
                id,
                faculty_id,
                subject_id,
                semester,
                period,
                faculty:users!faculty_id(name),
                subject:subjects!subject_id(subject_name, subject_code)
            `);
        
        if (error) {
            console.log('FULL ERROR:', error);
            throw error;
        }
        
        // Map database column names to frontend field names
        const mappedData = {
            id: data[0].id,
            faculty_id: data[0].faculty_id,
            subject_id: data[0].subject_id,
            semester: data[0].semester,
            period: data[0].period,
            faculty: data[0].faculty,
            subject: data[0].subject ? {
                name: data[0].subject.subject_name,
                code: data[0].subject.subject_code
            } : null
        };
        
        res.status(201).json(mappedData);
    } catch (error) {
        console.error('Error assigning subject to faculty:', error);
        res.status(500).json({ error: error.message });
    }
};

exports.deleteFacultyAssignment = async (req, res) => {
    const { id } = req.params;
    try {
        const { error } = await supabase
            .from('faculty_subject_mapping')
            .delete()
            .eq('id', id);
        
        if (error) throw error;
        res.status(200).json({ message: 'Assignment deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
