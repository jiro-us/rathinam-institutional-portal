import { supabase } from '../lib/supabase';
import type { FoodUser, FoodStudent, FoodDepartment, FoodToken } from '../types';

export class DatabaseSync {
    // Load all data from database
    static async loadAllData() {
        try {
            const { supabase } = await import('../lib/supabase');
            const results = { tokens: [], students: [], users: [], guestTokens: [] };
            
            // Load tokens
            try {
                const { data } = await supabase.from('tokens').select('*').order('issued_at', { ascending: false });
                if (data) results.tokens = data;
            } catch (e) {
                console.log('No tokens table found');
            }
            
            // Load students
            try {
                const { data } = await supabase.from('students').select('*').order('created_at', { ascending: true });
                if (data) results.students = data;
            } catch (e) {
                console.log('No students table found');
            }
            
            // Load users
            try {
                const { data } = await supabase.from('users').select('*').order('created_at', { ascending: true });
                if (data) results.users = data;
            } catch (e) {
                console.log('No users table found');
            }
            
            // Load guest tokens
            try {
                const { data } = await supabase.from('guest_tokens').select('*').order('distributed_at', { ascending: false });
                if (data) results.guestTokens = data;
            } catch (e) {
                console.log('No guest_tokens table found');
            }
            
            return results;
        } catch (error) {
            console.error('Failed to load data from database:', error);
            return { tokens: [], students: [], users: [], guestTokens: [] };
        }
    }

    // Sync users to database
    static async syncUsers(users: FoodUser[]) {
        try {
            for (const user of users) {
                const { error } = await supabase
                    .from('users')
                    .upsert({
                        username: user.username,
                        password: user.password,
                        email: user.email || '',
                        role: user.role,
                        department: user.department || null,
                        is_enabled: user.isEnabled,
                        last_login: user.lastLogin || null
                    }, { 
                        onConflict: 'username',
                        ignoreDuplicates: false 
                    });
                
                if (error) console.error('User sync error:', error);
            }
        } catch (error) {
            console.error('Failed to sync users:', error);
        }
    }

    // Sync students to database
    static async syncStudents(students: FoodStudent[]) {
        try {
            for (const student of students) {
                const { error } = await supabase
                    .from('students')
                    .upsert({
                        name: student.name,
                        roll_no: student.rollNo,
                        email: student.email,
                        department: student.department,
                        password_hash: student.password,
                        year: student.year || null,
                        course: student.course || null,
                        is_active: true
                    }, { 
                        onConflict: 'email',
                        ignoreDuplicates: false 
                    });
                
                if (error && error.code !== '23505') {
                    console.error('Student sync error:', error);
                }
            }
        } catch (error) {
            console.error('Failed to sync students:', error);
        }
    }

    // Sync guest tokens to database - DISABLED to prevent endless loops
    static async syncGuestToken(guestToken: any) {
        // Temporarily disabled to prevent database sync errors
        return;
    }

    // Sync tokens to database
    static async syncTokens(tokens: FoodToken[]) {
        try {
            for (const token of tokens) {
                const { error } = await supabase
                    .from('tokens')
                    .upsert({
                        token_number: token.id,
                        meal_type: token.mealType,
                        department: token.userCategory,
                        payment_type: token.paymentType,
                        price: token.price || 0,
                        reason: token.reason || null,
                        issued_at: token.issuedAt,
                        expires_at: token.expiresAt,
                        used: token.used || false,
                        used_at: token.usedAt || null,
                        claimed_by: token.claimedBy || null,
                        claimed_at: token.claimedAt || null,
                        issued_by: token.issuedBy || 'admin',
                        student_name: token.studentName || null,
                        student_roll_no: token.studentRollNo || null
                    }, { 
                        onConflict: 'token_number',
                        ignoreDuplicates: false 
                    });
                
                if (error) console.error('Token sync error:', error);
            }
        } catch (error) {
            console.error('Failed to sync tokens:', error);
        }
    }
    
    // Delete student from database
    static async deleteStudent(email: string, rollNo: string) {
        try {
            const { error } = await supabase
                .from('students')
                .delete()
                .or(`email.eq.${email},roll_no.eq.${rollNo}`);
            
            if (error) {
                console.error('Student deletion error:', error);
                return { success: false, error };
            }
            
            console.log('✅ Student deleted from database:', email);
            return { success: true };
        } catch (error) {
            console.error('Failed to delete student:', error);
            return { success: false, error };
        }
    }
    
    // Remove duplicate guest tokens
    static async removeDuplicateGuestTokens() {
        try {
            const { error } = await supabase.rpc('remove_duplicate_guest_tokens');
            if (error) {
                console.error('Failed to remove duplicates:', error);
                // Fallback: manual cleanup
                await supabase.from('guest_tokens').delete().in('id', 
                    supabase.from('guest_tokens')
                        .select('id')
                        .not('id', 'in', 
                            supabase.from('guest_tokens')
                                .select('MIN(id)')
                                .groupBy('token_id')
                        )
                );
            }
        } catch (error) {
            console.error('Failed to cleanup duplicates:', error);
        }
    }

    // Sync all data to database
    static async syncAllData(data: { tokens?: FoodToken[], students?: any[], users?: FoodUser[], guestTokens?: any[] }) {
        try {
            if (data.tokens) await this.syncTokens(data.tokens);
            if (data.students) await this.syncStudents(data.students);
            if (data.users) await this.syncUsers(data.users);
            // Disabled guest token sync to prevent endless loops
            // if (data.guestTokens) {
            //     for (const guestToken of data.guestTokens) {
            //         await this.syncGuestToken(guestToken);
            //     }
            // }
        } catch (error) {
            console.error('Failed to sync all data:', error);
        }
    }
}