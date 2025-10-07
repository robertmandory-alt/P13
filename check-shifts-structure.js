import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://frcrtkfyuejqgclrlpna.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZyY3J0a2Z5dWVqcWdjbHJscG5hIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk0MjEyMjgsImV4cCI6MjA3NDk5NzIyOH0.aeUln_V6snpVxAxNy_Uu0Nb1jl-Qpowplkpk6hBA_-o';

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkShiftsStructure() {
    try {
        console.log('🔍 Checking shifts table structure...');
        
        // Get shifts data to see actual columns
        const { data: shifts, error } = await supabase
            .from('shifts')
            .select('*')
            .limit(3);
            
        if (error) {
            console.error('❌ Error:', error.message);
        } else {
            console.log('✅ Shifts data:');
            if (shifts.length > 0) {
                console.log('Columns found:', Object.keys(shifts[0]));
                shifts.forEach((shift, index) => {
                    console.log(`Shift ${index + 1}:`, shift);
                });
            } else {
                console.log('No shifts found in database');
            }
        }
        
        // Check personnel structure
        console.log('\n🔍 Checking personnel base_id assignments...');
        
        const { data: personnel, error: personnelError } = await supabase
            .from('personnel')
            .select('id, name, base_id');
            
        if (personnelError) {
            console.error('❌ Personnel Error:', personnelError.message);
        } else {
            console.log('✅ Personnel data:');
            personnel.forEach(person => {
                console.log(`${person.name}: base_id = ${person.base_id}`);
            });
        }
        
        // Check bases
        console.log('\n🔍 Checking bases...');
        
        const { data: bases, error: basesError } = await supabase
            .from('bases')
            .select('id, name');
            
        if (basesError) {
            console.error('❌ Bases Error:', basesError.message);
        } else {
            console.log('✅ Available bases:');
            bases.forEach(base => {
                console.log(`${base.name}: id = ${base.id}`);
            });
        }
        
    } catch (error) {
        console.error('❌ Error:', error.message);
    }
}

checkShiftsStructure();