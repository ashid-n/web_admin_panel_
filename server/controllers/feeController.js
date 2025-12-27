const supabase = require('../config/supabase');

exports.getInvoices = async (req, res) => {
    if (!supabase) {
        return res.status(503).json({ error: 'Database connection not available (check .env keys)' });
    }
    try {
        const { data, error } = await supabase
            .from('invoices')
            .select('*');
            
        if (error) throw error;
        
        res.status(200).json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.createInvoice = async (req, res) => {
    const { student, amount, date, status } = req.body;
    try {
        const { data, error } = await supabase
            .from('invoices')
            .insert([{ student, amount, date, status }])
            .select();
            
        if (error) throw error;
        
        res.status(201).json({ message: 'Invoice generated', invoice: data[0] });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
