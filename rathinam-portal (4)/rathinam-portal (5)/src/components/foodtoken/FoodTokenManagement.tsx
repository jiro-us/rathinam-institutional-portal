import React, { useState, useEffect } from 'react';
import type { FoodToken, FoodMealType, FoodPaymentType, FoodDepartment, FoodStudent, UserWithRole, FoodUser, View } from '../../types';
import { Module, Permission } from '../../types';
import FoodTokenGenerator from './FoodTokenGenerator';
import FoodTokenScanner from './FoodTokenScanner';
import FoodTokenReports from './FoodTokenReports';
import FoodStudentManagement from './FoodStudentManagement';
import GuestTokenDistribution from './GuestTokenDistribution';
import FoodTokenLogin from './FoodTokenLogin';
import StudentLogin from './StudentLogin';
import StudentPortal from './StudentPortal';
import NewScannerSystem from './NewScannerSystem';
import InstitutionTokenManager from './InstitutionTokenManager';
import AdminDashboard from './AdminDashboard';
import InstitutionSelection from './InstitutionSelection';

interface FoodTokenManagementProps {
    currentUser: UserWithRole | null;
    hasPermission: (module: Module, permission: Permission) => boolean;
    addNotification: (message: string, type: 'success' | 'error') => void;
    onNavigate: (view: View) => void;
    initialView?: View;
}

type FoodTokenView = 'generator' | 'scanner' | 'reports' | 'students' | 'guests';

const FoodTokenManagement: React.FC<FoodTokenManagementProps> = ({
    currentUser,
    hasPermission,
    addNotification,
    onNavigate,
    initialView
}) => {
    const [foodUser, setFoodUser] = useState<FoodUser | null>(null);
    const [currentStudent, setCurrentStudent] = useState<FoodStudent | null>(null);
    const [loginMode, setLoginMode] = useState<'admin' | 'student'>('admin');
    const [showInstitutionSelection, setShowInstitutionSelection] = useState(false);
    const [view, setView] = useState<FoodTokenView>('generator');
    const [tokens, setTokens] = useState<FoodToken[]>([]);
    const [departments, setDepartments] = useState<FoodDepartment[]>([]);
    const [students, setStudents] = useState<FoodStudent[]>([]);

    // Auto-login portal users to food token system
    useEffect(() => {
        // Set student mode if coming from student link
        if (initialView === 'food_tokens_student') {
            setLoginMode('student');
            return;
        }
        
        if (currentUser && initialView) {
            // Skip auto-login for institution view - require manual login
            if (initialView === 'food_tokens_institution') {
                return;
            }
            
            const roleMapping: { [key: string]: 'Admin' | 'Scanner' | 'User' } = {
                'role-food-scanner': 'Scanner',
                'role-food-institution': 'User',
            };
            
            const userRoles = Object.values(currentUser.companyRoles).flat();
            let foodRole: 'Admin' | 'Scanner' | 'User' | null = null;
            
            for (const role of userRoles) {
                if (roleMapping[role]) {
                    foodRole = roleMapping[role];
                    break;
                }
            }
            
            if (!foodRole && hasPermission(Module.FoodToken, 'delete')) {
                foodRole = 'Admin';
            }
            
            if (foodRole) {
                const autoFoodUser: FoodUser = {
                    id: currentUser.id,
                    username: currentUser.name,
                    password: '',
                    email: currentUser.email,
                    role: foodRole,
                    department: currentUser.department,
                    isEnabled: true,
                };
                setFoodUser(autoFoodUser);
            }
        }
    }, [currentUser, initialView, hasPermission]);

    // Initialize departments
    useEffect(() => {
        const initialDepartments = [
            { id: 'dept-1', name: 'RPS' },
            { id: 'dept-2', name: 'KPM' },
            { id: 'dept-3', name: 'RTC' },
            { id: 'dept-4', name: 'RCAS' },
            { id: 'dept-5', name: 'Admin' },
            { id: 'dept-6', name: 'Chairman Office' },
            { id: 'dept-7', name: 'HR' }
        ];
        setDepartments(initialDepartments);
    }, []);

    // Load tokens and students with database sync
    useEffect(() => {
        const loadData = async () => {
            try {
                // Skip database if no credentials
                if (!import.meta.env.VITE_SUPABASE_URL) {
                    throw new Error('No Supabase credentials');
                }
                
                // Load from database first
                const { DatabaseSync } = await import('../../services/DatabaseSync');
                const { supabase } = await import('../../lib/supabase');
                
                // Load tokens from database - try multiple table names
                let dbTokens = null;
                try {
                    const { data } = await supabase.from('tokens').select('*').order('issued_at', { ascending: false });
                    dbTokens = data;
                } catch {
                    try {
                        const { data } = await supabase.from('food_tokens').select('*').order('created_at', { ascending: false });
                        dbTokens = data;
                    } catch {
                        const { data } = await supabase.from('simple_tokens').select('*').order('created_at', { ascending: false });
                        dbTokens = data;
                    }
                }
                
                // Always prioritize localStorage over database to preserve local changes
                const savedTokens = localStorage.getItem('food-tokens');
                let localTokens = savedTokens ? JSON.parse(savedTokens) : [];
                
                if (dbTokens && dbTokens.length > 0) {
                    const dbTokensList = dbTokens.map(t => ({
                        id: t.token_number || t.id || t.tokenId,
                        mealType: t.meal_type || t.mealType,
                        userCategory: t.department || t.user_category || t.userCategory,
                        paymentType: t.payment_type || t.paymentType,
                        price: (t.payment_type || t.paymentType) === 'Paid' ? getMealPrice(t.meal_type || t.mealType) : 0,
                        reason: t.reason,
                        issuedAt: t.issued_at || t.issuedAt || t.created_at,
                        issuedBy: t.issued_by || t.issuedBy || 'admin',
                        expiresAt: t.expires_at || t.expiresAt,
                        used: t.used || false,
                        usedAt: t.used_at || t.usedAt,
                        usedBy: t.used_by || t.usedBy,
                        claimedBy: t.claimed_by || t.claimedBy,
                        claimedAt: t.claimed_at || t.claimedAt,
                        studentName: t.student_name || t.studentName,
                        studentRollNo: t.student_roll_no || t.studentRollNo,
                        status: t.used ? 'used' : (t.claimed_by || t.claimedBy) ? 'claimed' : 'available'
                    }));
                    
                    // Merge: keep local tokens that exist, add new ones from database
                    const localIds = localTokens.map(t => t.id);
                    const newFromDb = dbTokensList.filter(t => !localIds.includes(t.id));
                    const mergedTokens = [...localTokens, ...newFromDb];
                    
                    console.log('✅ Merged', mergedTokens.length, 'tokens (local + database)');
                    setTokens(mergedTokens);
                    localStorage.setItem('food-tokens', JSON.stringify(mergedTokens));
                } else {
                    setTokens(localTokens);
                }
                
                // Load students with conflict resolution
                let dbStudents = null;
                try {
                    const { data } = await supabase.from('students').select('*').order('created_at', { ascending: true });
                    dbStudents = data;
                } catch {
                    try {
                        const { data } = await supabase.from('food_students').select('*').order('created_at', { ascending: true });
                        dbStudents = data;
                    } catch (e) {
                        console.log('No students table found');
                    }
                }
                
                const savedStudents = localStorage.getItem('students');
                let localStudents = savedStudents ? JSON.parse(savedStudents) : [];
                
                if (dbStudents && dbStudents.length > 0) {
                    // Only use database data if localStorage is empty (first load)
                    if (localStudents.length === 0) {
                        const dbStudentsList = dbStudents.map(s => ({
                            id: s.id,
                            name: s.name,
                            rollNo: s.roll_no || s.rollNo,
                            email: s.email,
                            department: s.department,
                            year: s.year,
                            course: s.course,
                            password: s.password_hash || s.password,
                            claimedTokens: [],
                            createdAt: s.created_at || s.createdAt
                        }));
                        setStudents(dbStudentsList);
                        localStorage.setItem('students', JSON.stringify(dbStudentsList));
                    } else {
                        // Use local data to preserve deletions
                        setStudents(localStudents);
                    }
                } else {
                    setStudents(localStudents);
                }
                
                // Load users with conflict resolution
                let dbUsers = null;
                try {
                    const { data } = await supabase.from('users').select('*').order('created_at', { ascending: true });
                    dbUsers = data;
                } catch (e) {
                    console.log('No users table found');
                }
                
                const savedUsers = localStorage.getItem('food-users');
                let localUsers = savedUsers ? JSON.parse(savedUsers) : [];
                
                if (localUsers.length === 0) {
                    if (dbUsers && dbUsers.length > 0) {
                        // Use database data on first load
                        const dbUsersList = dbUsers.map(u => ({
                            id: u.id,
                            username: u.username,
                            password: u.password,
                            email: u.email,
                            role: u.role,
                            department: u.user_category,
                            isEnabled: u.is_enabled !== false,
                            lastLogin: u.last_login
                        }));
                        localStorage.setItem('food-users', JSON.stringify(dbUsersList));
                        console.log('✅ Loaded', dbUsersList.length, 'users from database');
                    } else {
                        // Set default users if none exist
                        const defaultUsers = [
                            { id: 'food-admin', username: 'admin', password: 'admin123', role: 'Admin', isEnabled: true },
                            { id: 'food-scanner', username: 'scanner', password: 'scanner123', role: 'Scanner', isEnabled: true },
                            { id: 'food-user', username: 'user', password: 'user123', role: 'User', isEnabled: true }
                        ];
                        localStorage.setItem('food-users', JSON.stringify(defaultUsers));
                    }
                }
                
                // Load guest tokens from database
                let dbGuestTokens = null;
                try {
                    const { data } = await supabase.from('guest_tokens').select('*').order('distributed_at', { ascending: false });
                    dbGuestTokens = data;
                } catch (e) {
                    console.log('No guest_tokens table found');
                }
                
                const savedGuestTokens = localStorage.getItem('distributed-tokens');
                let localGuestTokens = savedGuestTokens ? JSON.parse(savedGuestTokens) : [];
                
                if (dbGuestTokens && dbGuestTokens.length > 0) {
                    // Merge database and local guest tokens
                    const dbGuestTokensList = dbGuestTokens.map(gt => ({
                        id: gt.id,
                        guestName: gt.guest_name,
                        guestPhone: gt.guest_phone,
                        guestEmail: gt.guest_email,
                        purpose: gt.purpose,
                        distributedBy: gt.distributed_by,
                        distributedAt: gt.distributed_at,
                        tokenId: gt.token_id,
                        mealType: gt.meal_type,
                        institution: gt.department
                    }));
                    
                    // Keep local guest tokens that exist, add new ones from database
                    const localIds = localGuestTokens.map(gt => gt.id);
                    const newFromDb = dbGuestTokensList.filter(gt => !localIds.includes(gt.id));
                    const mergedGuestTokens = [...localGuestTokens, ...newFromDb];
                    
                    localStorage.setItem('distributed-tokens', JSON.stringify(mergedGuestTokens));
                    console.log('✅ Merged', mergedGuestTokens.length, 'guest tokens (local + database)');
                }
            } catch (error) {
                console.error('Database load error, using localStorage:', error);
                // Fallback to localStorage on error
                const savedTokens = localStorage.getItem('food-tokens');
                const savedStudents = localStorage.getItem('students');
                if (savedTokens) setTokens(JSON.parse(savedTokens));
                if (savedStudents) setStudents(JSON.parse(savedStudents));
            }
        };

        loadData();
        
        // Listen for localStorage changes
        const handleStorageChange = (e: StorageEvent | CustomEvent) => {
            if (e instanceof StorageEvent) {
                if (e.key === 'food-tokens') {
                    const savedTokens = localStorage.getItem('food-tokens');
                    if (savedTokens) setTokens(JSON.parse(savedTokens));
                }
                if (e.key === 'students') {
                    const savedStudents = localStorage.getItem('students');
                    if (savedStudents) setStudents(JSON.parse(savedStudents));
                }
                if (e.key === 'distributed-tokens') {
                    // Reload tokens when distributed tokens change
                    const savedTokens = localStorage.getItem('food-tokens');
                    if (savedTokens) setTokens(JSON.parse(savedTokens));
                }
            }
        };
        
        window.addEventListener('storage', handleStorageChange);
        
        // Refresh data every 2 seconds for real-time updates
        const interval = setInterval(() => {
            const savedTokens = localStorage.getItem('food-tokens');
            if (savedTokens) setTokens(JSON.parse(savedTokens));
        }, 2000);
        
        // Sync all data to database every 2 minutes
        const syncInterval = setInterval(async () => {
            try {
                const { DatabaseSync } = await import('../../services/DatabaseSync');
                const savedTokens = localStorage.getItem('food-tokens');
                const savedStudents = localStorage.getItem('students');
                const savedUsers = localStorage.getItem('food-users');
                const savedGuestTokens = localStorage.getItem('distributed-tokens');
                
                const syncData: any = {};
                if (savedTokens) syncData.tokens = JSON.parse(savedTokens);
                if (savedStudents) syncData.students = JSON.parse(savedStudents);
                if (savedUsers) syncData.users = JSON.parse(savedUsers);
                if (savedGuestTokens) syncData.guestTokens = JSON.parse(savedGuestTokens);
                
                await DatabaseSync.syncAllData(syncData);
                console.log('✅ Periodic sync completed');
            } catch (error) {
                console.error('Periodic sync failed:', error);
            }
        }, 120000); // 2 minutes

        return () => {
            clearInterval(interval);
            clearInterval(syncInterval);
            window.removeEventListener('storage', handleStorageChange);
        };
    }, []);

    const addToken = async (tokenData: Partial<FoodToken>): Promise<FoodToken> => {
        const now = new Date();
        const tokenId = `FT${now.getFullYear()}${(now.getMonth() + 1).toString().padStart(2, '0')}${now.getDate().toString().padStart(2, '0')}-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
        
        const newToken: FoodToken = {
            id: tokenId,
            mealType: tokenData.mealType!,
            userCategory: tokenData.userCategory!,
            paymentType: tokenData.paymentType!,
            price: tokenData.paymentType === 'Paid' ? getMealPrice(tokenData.mealType!) : 0,
            reason: tokenData.reason,
            issuedAt: now.toISOString(),
            issuedBy: foodUser?.username || 'system',
            expiresAt: tokenData.expiresAt || getDefaultExpiry().toISOString(),
            used: false,
            status: 'available'
        };

        setTokens(prev => {
            const updated = [newToken, ...prev];
            localStorage.setItem('food-tokens', JSON.stringify(updated));
            // Trigger storage event for cross-component sync
            window.dispatchEvent(new StorageEvent('storage', {
                key: 'food-tokens',
                newValue: JSON.stringify(updated)
            }));
            
            // Sync to database immediately
            import('../../services/DatabaseSync').then(({ DatabaseSync }) => {
                DatabaseSync.syncTokens(updated);
            }).catch(console.error);
            
            return updated;
        });

        return newToken;
    };

    const getMealPrice = (mealType: FoodMealType): number => {
        const prices = {
            'Breakfast': 20,
            'Lunch': 30,
            'Dinner': 25
        };
        return prices[mealType] || 0;
    };

    const getDefaultExpiry = (): Date => {
        const now = new Date();
        return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
    };

    const handleClaimToken = async (tokenId: string, student: FoodStudent): Promise<boolean> => {
        try {
            setTokens(prev => {
                const updated = prev.map(token => 
                    token.id === tokenId 
                        ? {
                            ...token,
                            claimedBy: student.email,
                            claimedAt: new Date().toISOString(),
                            studentName: student.name,
                            studentRollNo: student.rollNo,
                            status: 'claimed' as const
                        }
                        : token
                );
                localStorage.setItem('food-tokens', JSON.stringify(updated));
                window.dispatchEvent(new StorageEvent('storage', {
                    key: 'food-tokens',
                    newValue: JSON.stringify(updated)
                }));
                
                // Sync to database
                import('../../services/DatabaseSync').then(({ DatabaseSync }) => {
                    DatabaseSync.syncTokens(updated);
                }).catch(console.error);
                
                return updated;
            });
            return true;
        } catch (error) {
            console.error('Error claiming token:', error);
            return false;
        }
    };

    const handleScanToken = async (tokenId: string, scannedBy: string): Promise<{ success: boolean; message: string; token?: FoodToken }> => {
        const token = tokens.find(t => t.id === tokenId);
        
        if (!token) {
            return { success: false, message: 'Token not found' };
        }

        if (token.expiresAt && new Date() > new Date(token.expiresAt)) {
            return { success: false, message: 'Expired' };
        }

        if (token.used) {
            return { success: false, message: 'Already used!' };
        }

        if (!token.claimedBy) {
            return { success: false, message: 'Not claimed' };
        }

        const updatedToken = {
            ...token,
            used: true,
            usedAt: new Date().toISOString(),
            usedBy: scannedBy,
            status: 'used' as const
        };

        setTokens(prev => {
            const updated = prev.map(t => t.id === tokenId ? updatedToken : t);
            localStorage.setItem('food-tokens', JSON.stringify(updated));
            window.dispatchEvent(new StorageEvent('storage', {
                key: 'food-tokens',
                newValue: JSON.stringify(updated)
            }));
            return updated;
        });

        return { success: true, message: 'Valid token', token: updatedToken };
    };

    const handleFoodLogin = async (username: string, password: string): Promise<{ success: boolean, message: string }> => {
        try {
            console.log('🔐 Attempting login for:', username);
            
            // First try to load users from database
            const { supabase } = await import('../../lib/supabase');
            const { data: dbUsers, error } = await supabase.from('users').select('*');
            
            let allUsers: FoodUser[] = [];
            
            if (!error && dbUsers && dbUsers.length > 0) {
                // Use database users
                allUsers = dbUsers.map(u => ({
                    id: u.id,
                    username: u.username,
                    password: u.password,
                    email: u.email,
                    role: u.role,
                    department: u.department,
                    isEnabled: u.is_enabled !== false,
                    lastLogin: u.last_login
                }));
                console.log('✅ Loaded', allUsers.length, 'users from database for login');
                console.log('📋 Available users:', allUsers.map(u => ({ username: u.username, role: u.role, enabled: u.isEnabled })));
            } else {
                console.log('⚠️ Database error or no users, using fallback:', error?.message);
                // Fallback to localStorage
                const savedUsers = localStorage.getItem('food-users');
                if (savedUsers) {
                    try {
                        allUsers = JSON.parse(savedUsers);
                        console.log('📦 Using localStorage users:', allUsers.length);
                        console.log('📋 localStorage users:', allUsers.map(u => ({ username: u.username, role: u.role, enabled: u.isEnabled })));
                    } catch (error) {
                        console.error('Error parsing saved users:', error);
                    }
                }
                
                // If still no users, use defaults
                if (allUsers.length === 0) {
                    allUsers = [
                        { id: 'food-admin', username: 'admin', password: 'admin123', role: 'Admin' as any, isEnabled: true },
                        { id: 'food-scanner', username: 'scanner', password: 'scanner123', role: 'Scanner' as any, isEnabled: true },
                        { id: 'food-user', username: 'user', password: 'user123', role: 'User' as any, isEnabled: true }
                    ];
                    console.log('🔧 Using default users');
                }
            }
            
            console.log('🔍 Looking for user:', username, 'in', allUsers.length, 'users');
            const user = allUsers.find(u => u.username === username && u.password === password);
            console.log('👤 Found user:', user ? { username: user.username, role: user.role, enabled: user.isEnabled } : 'NOT FOUND');
            
            if (user && user.isEnabled) {
                console.log('🎯 Checking role access for view:', initialView, 'user role:', user.role);
                
                // Check if user role matches the expected role for the current view
                if (initialView === 'food_tokens_admin' && user.role !== 'Admin') {
                    return { success: false, message: 'Admin access required for this section.' };
                }
                if (initialView === 'food_tokens_scanner' && user.role !== 'Scanner') {
                    return { success: false, message: 'Scanner access required for this section.' };
                }
                if (initialView === 'food_tokens_institution' && user.role !== 'User') {
                    return { success: false, message: 'Institution manager access required for this section.' };
                }
                
                // Update last login in database
                try {
                    await supabase.from('users').update({ 
                        last_login: new Date().toISOString() 
                    }).eq('id', user.id);
                } catch (updateError) {
                    console.log('Could not update last login:', updateError);
                }
                
                console.log('✅ Login successful for:', user.username);
                setFoodUser(user);
                return { success: true, message: 'Login successful' };
            }
            
            console.log('❌ Login failed - invalid credentials or user disabled');
            return { success: false, message: 'Invalid username or password.' };
        } catch (error) {
            console.error('Login error:', error);
            return { success: false, message: 'Login failed. Please try again.' };
        }
    };

    const handleInstitutionLogin = async (institutionCode: string, username: string, password: string): Promise<{ success: boolean, message: string }> => {
        try {
            console.log('🏛️ Institution login attempt:', institutionCode, username);
            let allUsers: FoodUser[] = [];
            
            const { supabase } = await import('../../lib/supabase');
            const { data: dbUsers, error } = await supabase.from('users').select('*');
            
            if (dbUsers && dbUsers.length > 0) {
                allUsers = dbUsers.map(u => ({
                    id: u.id,
                    username: u.username,
                    password: u.password,
                    email: u.email,
                    role: u.role,
                    department: u.department,
                    isEnabled: u.is_enabled !== false,
                    lastLogin: u.last_login
                }));
            } else {
                const savedUsers = localStorage.getItem('food-users');
                if (savedUsers) {
                    allUsers = JSON.parse(savedUsers);
                }
            }
            
            const user = allUsers.find(u => 
                u.username === username && 
                u.password === password && 
                u.role === 'User' && 
                u.department === institutionCode
            );
            
            if (user && user.isEnabled) {
                try {
                    await supabase.from('users').update({ 
                        last_login: new Date().toISOString() 
                    }).eq('id', user.id);
                } catch (updateError) {
                    console.log('Could not update last login:', updateError);
                }
                
                console.log('✅ Institution login successful:', user.username, institutionCode);
                setFoodUser(user);
                setShowInstitutionSelection(false);
                return { success: true, message: 'Login successful' };
            }
            
            return { success: false, message: 'Invalid credentials for this institution.' };
        } catch (error) {
            console.error('Institution login error:', error);
            return { success: false, message: 'Login failed. Please try again.' };
        }
    };

    const handleStudentLogin = async (email: string, name: string, rollNo: string, department: string, password: string) => {
        if (!email.toLowerCase().endsWith('@rathinam.in')) {
            addNotification('Please use your college email (@rathinam.in)', 'error');
            return;
        }

        const savedStudents = localStorage.getItem('students');
        let allStudents = savedStudents ? JSON.parse(savedStudents) : [];
        
        let student = allStudents.find((s: FoodStudent) => s.email === email);
        
        if (!student) {
            student = {
                id: `student-${Date.now()}`,
                name,
                rollNo,
                email,
                department,
                claimedTokens: [],
                createdAt: new Date().toISOString(),
                password
            };
            allStudents.push(student);
            localStorage.setItem('students', JSON.stringify(allStudents));
            window.dispatchEvent(new StorageEvent('storage', {
                key: 'students',
                newValue: JSON.stringify(allStudents)
            }));
            addNotification(`Account created! Welcome ${name}!`, 'success');
        } else {
            if (student.password !== password) {
                addNotification('Incorrect password!', 'error');
                return;
            }
            addNotification(`Welcome back ${student.name}!`, 'success');
        }
        
        setStudents(allStudents);
        localStorage.setItem('students', JSON.stringify(allStudents));
        window.dispatchEvent(new StorageEvent('storage', {
            key: 'students',
            newValue: JSON.stringify(allStudents)
        }));
        
        // Sync to database
        import('../../services/DatabaseSync').then(({ DatabaseSync }) => {
            DatabaseSync.syncStudents(allStudents);
        }).catch(console.error);
        
        setCurrentStudent(student);
    };

    // Student Portal
    if (currentStudent) {
        return <StudentPortal 
            student={currentStudent} 
            tokens={tokens} 
            onClaimToken={handleClaimToken}
            onLogout={() => {
                setCurrentStudent(null);
                onNavigate('login');
            }}
            onNavigate={onNavigate}
        />;
    }

    // Institution Token Manager for User role
    if (foodUser && foodUser.role === 'User') {
        return <InstitutionTokenManager 
            currentUser={foodUser}
            tokens={tokens}
            institutions={departments}
            onLogout={() => {
                setFoodUser(null);
                onNavigate('login');
            }}
            onNavigate={onNavigate}
        />;
    }

    // Scanner System
    if (foodUser && foodUser.role === 'Scanner') {
        return <NewScannerSystem 
            scannerName={foodUser.username}
            onLogout={() => {
                setFoodUser(null);
                onNavigate('login');
            }}
            onNavigate={onNavigate}
        />;
    }

    // Admin Dashboard
    if (foodUser && foodUser.role === 'Admin') {
        return <AdminDashboard 
            currentUser={foodUser}
            onLogout={() => {
                setFoodUser(null);
                onNavigate('login');
            }}
            onNavigateBack={() => onNavigate('dashboard')}
            onNavigate={onNavigate}
        />;
    }



    // Login Screens
    if (!foodUser) {
        if (loginMode === 'student') {
            return (
                <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
                    <StudentLogin 
                        onLogin={handleStudentLogin} 
                        departments={departments.map(d => d.name)}
                        onBack={() => onNavigate('login')}
                    />
                </div>
            );
        }
        
        const getLoginTitle = () => {
            switch (initialView) {
                case 'food_tokens_admin': return 'Admin System Login';
                case 'food_tokens_scanner': return 'Scanner System Login';
                case 'food_tokens_institution': return 'Institution Token Manager Login';
                default: return 'Food Token System Login';
            }
        };
        
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
                <FoodTokenLogin onLogin={handleFoodLogin} title={getLoginTitle()} />
                <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50">
                    <button 
                        onClick={() => onNavigate('dashboard')}
                        className="bg-slate-600 hover:bg-slate-700 text-white font-medium px-6 py-3 rounded-lg shadow-sm transition-colors"
                    >
                        ← Back to Portal
                    </button>
                </div>
            </div>
        );
    }

    // This should never be reached since all roles are handled above
    return null;
};

export default FoodTokenManagement;