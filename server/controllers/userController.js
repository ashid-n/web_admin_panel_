const supabase = require('../config/supabase');

exports.getAllUsers = async (req, res) => {
    console.log('GET /api/users - Fetching all users');
    if (!supabase) {
        console.error('Database connection missing in getAllUsers');
        return res.status(503).json({ error: 'Database connection not available (check .env keys)' });
    }
    try {
        const { data, error } = await supabase
            .from('users')
            .select('*');
            
        if (error) {
            console.error('Supabase error in getAllUsers:', error);
            throw error;
        }
        
        console.log(`Fetched ${data.length} users`);
        res.status(200).json(data);
    } catch (error) {
        console.error('Exception in getAllUsers:', error);
        res.status(500).json({ error: error.message });
    }
};

exports.createUser = async (req, res) => {
    console.log('POST /api/users - Received createUser request:', req.body);
    const { name, email, role, course, batch, department, designation } = req.body;
    try {
        const { data, error } = await supabase
            .from('users')
            .insert([{ 
                name, 
                email, 
                role, 
                course: course || null, 
                batch: batch || null, 
                department: department || null, 
                designation: designation || null, 
                status: 'Active' 
            }])
            .select();
            
        if (error) {
            console.error('Supabase error in createUser:', error);
            throw error;
        }
        
        console.log('User created successfully:', data[0]);
        res.status(201).json({ message: 'User created successfully', user: data[0] });
    } catch (error) {
        console.error('Exception in createUser:', error);
        res.status(500).json({ error: error.message || 'Database insert failed' });
    }
};

exports.updateUser = async (req, res) => {
    const { id } = req.params;
    const { name, email, role, course, batch, department, designation, status } = req.body;
    console.log(`PUT /api/users/${id} - Request Body:`, req.body);
    
    try {
        // First, check if the user exists at all
        const { data: existingUser, error: checkError } = await supabase
            .from('users')
            .select('id')
            .eq('id', id);
        
        if (checkError) console.error('Error checking user existence:', checkError);
        console.log('User existence check result:', existingUser);

        const { data, error } = await supabase
            .from('users')
            .update({ 
                name, 
                email, 
                role, 
                course: course || null, 
                batch: batch || null, 
                department: department || null, 
                designation: designation || null, 
                status: status || 'Active' 
            })
            .eq('id', id)
            .select();
            
        if (error) {
            console.error('Supabase error in updateUser:', error);
            throw error;
        }
        
        if (!data || data.length === 0) {
            console.warn(`Update returned empty array for ID ${id}. Possible RLS block.`);
            return res.status(404).json({ error: 'User not found or update blocked by security' });
        }

        console.log('User updated successfully:', data[0]);
        res.status(200).json({ message: 'User updated successfully', user: data[0] });
    } catch (error) {
        console.error('Exception in updateUser:', error);
        res.status(500).json({ error: error.message || 'Database update failed' });
    }
};

exports.deleteUser = async (req, res) => {
    const { id } = req.params;
    console.log(`DELETE /api/users/${id} - Received deleteUser request`);
    try {
        const { data, error } = await supabase
            .from('users')
            .delete()
            .eq('id', id)
            .select();
            
        if (error) {
            console.error('Supabase error in deleteUser:', error);
            throw error;
        }
        
        if (!data || data.length === 0) {
            console.warn(`Delete affected 0 rows for ID ${id}. Possibly RLS block.`);
            return res.status(404).json({ error: 'User not found or delete blocked' });
        }
        
        console.log(`User ${id} deleted successfully`);
        res.status(200).json({ message: `User ${id} deleted` });
    } catch (error) {
        console.error('Exception in deleteUser:', error);
        res.status(500).json({ error: error.message });
    }
};
