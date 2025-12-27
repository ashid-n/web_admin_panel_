const supabase = require('../config/supabase');

exports.getBuses = async (req, res) => {
    if (!supabase) {
        return res.status(503).json({ error: 'Database connection not available' });
    }
    try {
        const { data, error } = await supabase
            .from('buses')
            .select('*');
            
        if (error) throw error;
        res.status(200).json(data);
    } catch (error) {
        console.error('Error fetching buses:', error);
        res.status(500).json({ error: error.message });
    }
};

exports.updateLocation = async (req, res) => {
    const { id } = req.params;
    const { lat, lng } = req.body;
    try {
        const { error } = await supabase
            .from('buses')
            .update({ lat, lng, last_updated: new Date() })
            .eq('id', id);
            
        if (error) throw error;
        res.status(200).json({ message: `Bus ${id} location updated` });
    } catch (error) {
        console.error('Error updating bus location:', error);
        res.status(500).json({ error: error.message });
    }
};
