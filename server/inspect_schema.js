const supabase = require('./config/supabase');

async function inspectSchema() {
    console.log('Inspecting "users" table schema...');
    
    if (!supabase) {
        console.error('❌ Supabase client not initialized. Check .env');
        return;
    }

    try {
        // Fetch one row to see its structure
        const { data, error } = await supabase
            .from('users')
            .select('*')
            .limit(1);

        if (error) {
            console.error('❌ Error fetching row:', error.message);
            return;
        }

        if (!data || data.length === 0) {
            console.log('ℹ️ Table is empty. Trying to find column names via a dummy update error...');
            const { error: updateError } = await supabase
                .from('users')
                .update({ non_existent_column: 'test' })
                .eq('id', '1');
            
            console.log('Update Error (might list columns):', updateError?.message);
        } else {
            console.log('✅ Found a row! Columns detected:');
            console.log(Object.keys(data[0]));
            console.log('Sample data:', data[0]);
        }

    } catch (err) {
        console.error('Unexpected error:', err);
    }
}

inspectSchema();
