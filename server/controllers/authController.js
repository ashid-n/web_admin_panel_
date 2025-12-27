const { createClient } = require('@supabase/supabase-js');
// const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

exports.login = async (req, res) => {
  const { email, password } = req.body;

  try {
    // const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    // if (error) throw error;
    
    // Mock response for now
    if (email === 'admin@institution.edu' && password === 'admin') {
         res.status(200).json({ 
            message: 'Login successful', 
            user: { email, role: 'admin' },
            token: 'mock-jwt-token' 
         });
    } else {
        res.status(401).json({ message: 'Invalid credentials' });
    }

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
