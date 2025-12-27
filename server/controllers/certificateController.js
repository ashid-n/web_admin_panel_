const supabase = require('../config/supabase');

exports.getRequests = async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('certificate_requests')
            .select('*')
            .order('request_date', { ascending: false });
        
        if (error) throw error;
        res.status(200).json(data || []);
    } catch (error) {

        res.status(500).json({ error: error.message });
    }
};

exports.issueCertificate = async (req, res) => {
    const { student_name, user_email, type, course, academic_year, purpose, dob, admission_no, semester, course_code, duration, period, grade } = req.body;
    try {
        const qrContent = `CERT-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        const { data, error } = await supabase
            .from('certificate_requests')
            .insert([{ 
                student_name, 
                user_email,
                type, 
                status: 'Pending', 
                request_date: new Date().toISOString().split('T')[0],
                course,
                academic_year,
                purpose,
                dob: dob === '' ? null : dob,
                admission_no,
                semester,
                course_code,
                duration,
                period,
                grade
            }])




            .select();

        if (error) throw error;
        res.status(201).json(data[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.approveRequest = async (req, res) => {
    const { id } = req.params;
    try {
        const qrContent = `CERT-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

        const { data, error } = await supabase
            .from('certificate_requests')
            .update({ status: 'Approved', qr_code_data: qrContent })
            .eq('id', id)
            .select();

        if (error) throw error;
        res.status(200).json(data[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
exports.deleteCertificate = async (req, res) => {
    const { id } = req.params;
    try {
        const { error } = await supabase
            .from('certificate_requests')
            .delete()
            .eq('id', id);

        if (error) throw error;
        res.status(200).json({ message: 'Certificate deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
