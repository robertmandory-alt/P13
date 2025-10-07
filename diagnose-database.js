import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://frcrtkfyuejqgclrlpna.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZyY3J0a2Z5dWVqcWdjbHJscG5hIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk0MjEyMjgsImV4cCI6MjA3NDk5NzIyOH0.aeUln_V6snpVxAxNy_Uu0Nb1jl-Qpowplkpk6hBA_-o';

const supabase = createClient(supabaseUrl, supabaseKey);

async function diagnoseDatabase() {
    try {
        console.log('🔍 Diagnosing Supabase Database Connection...');
        
        // 1. Test connection
        const { data: connectionTest, error: connectionError } = await supabase
            .from('profiles')
            .select('count', { count: 'exact' });
        
        if (connectionError) {
            console.error('❌ Connection Error:', connectionError.message);
            return;
        }
        console.log('✅ Database connection successful');
        
        // 2. Check tables structure
        console.log('\n📊 Checking table structures...');
        
        const tables = ['profiles', 'personnel', 'shifts', 'bases', 'performance_records', 'performance_submissions'];
        
        for (const table of tables) {
            try {
                const { data, error } = await supabase
                    .from(table)
                    .select('*')
                    .limit(1);
                
                if (error) {
                    console.log(`❌ ${table}: ${error.message}`);
                } else {
                    console.log(`✅ ${table}: Table exists and accessible`);
                }
            } catch (err) {
                console.log(`❌ ${table}: ${err.message}`);
            }
        }
        
        // 3. Test performance_records table specifically
        console.log('\n🎯 Testing performance_records table...');
        
        // Test insert with minimal data
        const testRecord = {
            id: 'test-record-' + Date.now(),
            personnel_id: '00000000-0000-0000-0000-000000000000', // placeholder
            day: 1,
            shift_id: null,
            base_id: null,
            submitting_base_id: null,
            year_month: '1403-6'
        };
        
        const { data: insertTest, error: insertError } = await supabase
            .from('performance_records')
            .insert(testRecord)
            .select();
        
        if (insertError) {
            console.log('❌ Insert test failed:', insertError.message);
            console.log('Full error details:', insertError);
        } else {
            console.log('✅ Insert test successful');
            
            // Clean up test record
            await supabase
                .from('performance_records')
                .delete()
                .eq('id', testRecord.id);
        }
        
        // 4. Check performance_submissions table
        console.log('\n📋 Testing performance_submissions table...');
        
        const testSubmission = {
            year_month: '1403-6',
            base_id: '00000000-0000-0000-0000-000000000000', // placeholder
            status: 'draft'
        };
        
        const { data: submissionTest, error: submissionError } = await supabase
            .from('performance_submissions')
            .upsert(testSubmission, { onConflict: 'year_month,base_id' });
        
        if (submissionError) {
            console.log('❌ Submission upsert test failed:', submissionError.message);
            console.log('Full error details:', submissionError);
        } else {
            console.log('✅ Submission upsert test successful');
        }
        
        // 5. Check foreign key constraints
        console.log('\n🔗 Checking sample data...');
        
        const { data: bases, error: basesError } = await supabase
            .from('bases')
            .select('id, name')
            .limit(5);
            
        if (basesError) {
            console.log('❌ Bases query failed:', basesError.message);
        } else {
            console.log('✅ Bases found:', bases.length);
            if (bases.length > 0) {
                console.log('   Sample base:', bases[0]);
            }
        }
        
        const { data: personnel, error: personnelError } = await supabase
            .from('personnel')
            .select('id, name, base_id')
            .limit(5);
            
        if (personnelError) {
            console.log('❌ Personnel query failed:', personnelError.message);
        } else {
            console.log('✅ Personnel found:', personnel.length);
            if (personnel.length > 0) {
                console.log('   Sample personnel:', personnel[0]);
            }
        }
        
        const { data: shifts, error: shiftsError } = await supabase
            .from('shifts')
            .select('id, name, code')
            .limit(5);
            
        if (shiftsError) {
            console.log('❌ Shifts query failed:', shiftsError.message);
        } else {
            console.log('✅ Shifts found:', shifts.length);
            if (shifts.length > 0) {
                console.log('   Sample shift:', shifts[0]);
            }
        }
        
        // 6. Check existing performance records
        console.log('\n📈 Checking existing performance records...');
        
        const { data: existingRecords, error: recordsError } = await supabase
            .from('performance_records')
            .select('*')
            .limit(5);
            
        if (recordsError) {
            console.log('❌ Performance records query failed:', recordsError.message);
        } else {
            console.log('✅ Performance records found:', existingRecords.length);
            if (existingRecords.length > 0) {
                console.log('   Sample record:', existingRecords[0]);
            }
        }
        
        console.log('\n✅ Database diagnosis completed successfully!');
        
    } catch (error) {
        console.error('❌ Diagnosis failed:', error.message);
    }
}

diagnoseDatabase();