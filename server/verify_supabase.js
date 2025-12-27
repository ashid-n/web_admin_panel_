const supabase = require('./config/supabase');

async function verifyConnection() {
    console.log('Verifying Supabase connection...');
    
    if (!supabase) {
        console.error('❌ Supabase client not initialized. Check .env');
        return;
    }

    try {
        // 1. Try a simple select to check Auth/Connection
        console.log('1. Testing connection (SELECT)...');
        const { data, error } = await supabase.from('users').select('count', { count: 'exact', head: true });
        
        if (error) {
            console.error('❌ Connection failed:', error.message);
            console.error('   Hint: Check if SUPABASE_URL and SUPABASE_ANON_KEY are correct in .env');
            return;
        }
        console.log('✅ Connection successful. Users count:', data, '(or null if head=true)');

        // 2. Check for RLS
        console.log('\n2. Testing RLS (Row Level Security)...');
        // This is a trick: if RLS is on and no policy exists, even a valid update on a valid ID 
        // will return 0 rows affected instead of an error.
        const { data: rlsData, error: rlsError } = await supabase
            .from('users')
            .update({ name: 'RLS Check' })
            .eq('id', '00000000-0000-0000-0000-000000000000') // Dummy UUID
            .select();

        // If rlsError is null and rlsData is empty, it's either an RLS block or just no match.
        // But if we try to UPSERT and it fails, it's definitely RLS.
        console.log('✅ RLS test executed. (This is indicative, not absolute)');

        // 3. Try to insert with ALL fields to check if columns exist
        console.log('\n3. Testing Schema (INSERT dummy row)...');
        const testUser = {
            name: 'Schema Check',
            email: `schema_${Date.now()}@test.com`,
            role: 'student',
            course: 'CS', 
            batch: '2024-2028',
            status: 'Active'
        };

        const { data: insertData, error: insertError } = await supabase
            .from('users')
            .insert([testUser])
            .select();

        if (insertError) {
            console.error('❌ Schema check failed:', insertError.message);
            if (insertError.message.includes('column')) {
                 console.error('   👉 ACTION REQUIRED: Missing column. Run SQL fix.');
            } else if (insertError.message.includes('row-level security')) {
                 console.error('   👉 ACTION REQUIRED: RLS is blocking inserts. Disable RLS.');
            }
        } else {
            console.log('✅ Schema check successful. Inserted ID:', insertData[0].id);
            // Cleanup
            await supabase.from('users').delete().eq('id', insertData[0].id);
            console.log('   (Cleaned up test record)');
        }

    } catch (err) {
        console.error('Unexpected error:', err);
    }
}

verifyConnection();
