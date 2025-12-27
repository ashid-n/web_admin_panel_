const supabase = require('./config/supabase');

async function inspectEvents() {
    console.log('Inspecting "events" table schema...');
    
    if (!supabase) {
        console.error('❌ Supabase client not initialized. Check .env');
        return;
    }

    try {
        const { data, error } = await supabase
            .from('events')
            .select('*')
            .limit(1);

        if (error) {
            console.error('❌ Error:', error.message);
            return;
        }

        if (data && data.length > 0) {
            console.log('✅ Columns detected:', Object.keys(data[0]));
        } else {
            console.log('ℹ️ Table "events" is empty. Attempting dummy insert to list columns...');
            const { error: insertError } = await supabase
                .from('events')
                .insert([{ non_existent_column_abc: 'test' }]);
            
            console.log('Error Message (check for column list):', insertError?.message);
        }

    } catch (err) {
        console.error('Unexpected error:', err);
    }
}

inspectEvents();
