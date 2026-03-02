import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://yyqbkbbzxvnpbkeyxglk.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl5cWJrYmJ6eHZucGJrZXl4Z2xrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI4MzczNTksImV4cCI6MjA3ODQxMzM1OX0.gmFVUeQmc-oDThmWNl6ZHixWLX2uoPgzdLMqUOFdGu4'
);

export const loadFoodUsersFromSupabase = async () => {
  try {
    const { data, error } = await supabase.from('users').select('*').order('created_at', { ascending: false });
    
    if (error) {
      console.error('Supabase error:', error);
      return [];
    }
    
    return data.map(user => ({
      id: user.id,
      username: user.username,
      password: user.password,
      email: user.email || '',
      role: user.role,
      department: user.department || '',
      isEnabled: user.is_enabled
    }));
  } catch (error) {
    console.error('Load users error:', error);
    return [];
  }
};

export default supabase;