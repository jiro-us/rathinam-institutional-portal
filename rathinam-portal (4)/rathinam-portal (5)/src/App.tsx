import React, { useState, useMemo, useEffect, useCallback } from 'react';
import type { View, PassWithDetails, Visitor, Employee, PassRequest, Hall, Booking, Permission, User, Company, Organization, EmployeePassWithDetails, Workflow, WorkflowStep, HelpdeskTicket } from './types';
import { Module, PassRequestStatus, WorkflowTriggerType, WorkflowActionType, WorkflowConditionOperator, BookingStatus, WorkflowStepType } from './types';
import { useMockData } from './hooks/useMockData';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import Dashboard from './components/Dashboard';
import VisitorRegistration from './components/VisitorRegistration';
import { GenericPassDisplay } from './components/common/GenericPassDisplay';
import QRScanner from './components/QRScanner';
import VisitorList from './components/VisitorList';
import EmployeeList from './components/EmployeeList';
import GatePassPage from './components/GatePassPage';
import Settings from './components/Settings';
import PublicPassRequest from './components/PublicPassRequest';
import HallBooking from './components/HallBooking';
import HallBookingList from './components/HallBookingList';
import HallManagement from './components/HallManagement';
import Reports from './components/Reports';
import UserManagement from './components/UserManagement';
import AccessDenied from './components/AccessDenied';
import Login from './components/Login';
import OrganizationManagement from './components/OrganizationManagement';
import SsoSettings from './components/SsoSettings';
import WorkflowManagement from './components/WorkflowManagement';
import WorkflowBuilder from './components/WorkflowBuilder';
import QRCodeGenerator from './components/QRCodeGenerator';

import { UsersIcon, BuildingOfficeIcon, CarIcon } from './components/icons';
import { Modal } from './components/common/Modal';
import Helpdesk, { HelpdeskTicketForm } from './components/Helpdesk';
import HelpdeskSettings from './components/HelpdeskSettings';
import { useSlaPolicies } from './hooks/useSlaPolicies';
import Profile from './components/Profile';
import FlightBookingManagement from './components/FlightBookingManagement';
import FoodTokenManagement from './components/foodtoken/FoodTokenManagement';
import FlightManagementSettings from './components/FlightManagementSettings';
import Students from './components/Students';

import { sanitizeForLog, sanitizeForHTML } from './utils/sanitize';


// Utility function moved outside component to prevent recreation on each render
const getAmenityIcon = (amenity: string) => {
    const amenityLower = amenity.toLowerCase();
    if (amenityLower.includes('projector')) return '📽️';
    if (amenityLower.includes('sound') || amenityLower.includes('mic')) return '🔊';
    if (amenityLower.includes('ac')) return '❄️';
    if (amenityLower.includes('stage')) return '🎭';
    if (amenityLower.includes('lighting')) return '💡';
    if (amenityLower.includes('whiteboard')) return '📋';
    if (amenityLower.includes('podium')) return '🎤';
    if (amenityLower.includes('outdoor')) return '🌳';
    return '✨';
};

// TODO: This component is too large (1000+ lines) and should be refactored into smaller components
// Consider extracting: QR scanning logic, pass generation, workflow processing, and modal handling
const App: React.FC = () => {
    // FIX: Destructure `allBookings` from `useMockData` to resolve reference errors.
    const {
        stats,
        visitorTrends,
        topVisitor,
        visitors,
        setVisitors,
        allVisitors,
        activePasses,
        employees,
        setEmployees,
        allEmployees,
        passRequests,
        setPassRequests,
        currentUser,
        users,
        allUsers,
        setUsers,
        roles,
        allRoles,
        setRoles,
        halls,
        setHalls,
        bookings,
        setBookings,
        allBookings,
        visitorPasses,
        setVisitorPasses,
        allVisitorPasses,
        employeePasses,
        setEmployeePasses,
        allEmployeePasses,
        workflows,
        setWorkflows,
        helpdeskTickets,
        setHelpdeskTickets,
        allHelpdeskTickets, // Added for direct manipulation
        selection,
        setSelection,
        activeCompanyId, // This is now the derived active company for role/creation context
        companies,
        setCompanies,
        organizations,
        setOrganizations,
        loggedInUser,
        setLoggedInUser,
        students,
        setStudents,
        allStudents,
    } = useMockData();
    
    const { slaPolicies, updateSlaPolicies } = useSlaPolicies();
    const [view, setView] = useState<View>('login');
    const [selectedPass, setSelectedPass] = useState<PassWithDetails | null>(null);
    const [selectedEmployeePass, setSelectedEmployeePass] = useState<EmployeePassWithDetails | null>(null);
    const [scannedPass, setScannedPass] = useState<{pass: any, principal: any, vehicle?: any, type: 'visitor' | 'employee', companyId: string} | null>(null);
    const [scanError, setScanError] = useState<string | null>(null);
    const [notifications, setNotifications] = useState<{id: number, message: string, type: 'success' | 'error'}[]>([]);
    const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
    const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [editingWorkflowId, setEditingWorkflowId] = useState<string | null>(null);
    const [editingHelpdeskTicketId, setEditingHelpdeskTicketId] = useState<string | null>(null);
    const [helpdeskCategories, setHelpdeskCategories] = useState<string[]>(['IT Support', 'Maintenance', 'Admin']);
    const [selectedHall, setSelectedHall] = useState<Hall | null>(null);
    


    const helpdeskAgents = useMemo(() => allUsers.filter(u => 
        Object.values(u.companyRoles).flat().some(roleId => {
            const role = allRoles.find(r => r.id === roleId);
            return role?.permissions[Module.Helpdesk] && role.permissions[Module.Helpdesk].length > 0;
        })
    ), [allUsers, allRoles]);

    useEffect(() => {
        const savedCategories = localStorage.getItem('helpdeskCategories');
        if (savedCategories) {
            try {
                const parsed = JSON.parse(savedCategories);
                if(Array.isArray(parsed)) {
                    setHelpdeskCategories(parsed);
                }
            } catch (e) {
                console.error("Failed to parse helpdesk categories from localStorage", e);
            }
        }
    }, []);

    const handleUpdateCategories = (newCategories: string[]) => {
        setHelpdeskCategories(newCategories);
        try {
            localStorage.setItem('helpdeskCategories', JSON.stringify(newCategories));
            addNotification("Helpdesk categories updated.", "success");
        } catch (error) {
            console.error('Failed to save categories:', error);
            addNotification("Failed to save categories.", "error");
        }
    };


    const addNotification = (message: string, type: 'success' | 'error') => {
        const id = Date.now();
        setNotifications(prev => [...prev, { id, message, type }]);
        setTimeout(() => {
            setNotifications(prev => prev.filter(n => n.id !== id));
        }, 5000);
    };

    const hasPermission = (module: Module, permission: Permission) => {
        if (!currentUser) return false;
        if (currentUser.role.isSuperAdmin) return true;
        return currentUser.role.permissions[module]?.includes(permission) ?? false;
    };
    
    const handleNavigate = (newView: View) => {
        if (newView === 'organization_management' && !currentUser?.role.isSuperAdmin) {
            setView('access_denied');
            return;
        }

        const moduleAccess: Partial<Record<View, Module>> = {
            dashboard: Module.Dashboard,
            visitors: Module.Visitors,
            employees: Module.Employees,
            add_employee: Module.Employees,
            gate_pass: Module.Passes,
            generate_qr: Module.Passes,
            halls: Module.HallBooking,
            bookings: Module.HallBooking,
            users: Module.Users,
            reports: Module.Reports,
            settings: Module.Settings,
            sso_settings: Module.SsoSettings,
            workflow_management: Module.WorkflowManagement,
            workflow_builder: Module.WorkflowManagement,
            scan: Module.Visitors,
            register: Module.Visitors,
            organization_management: Module.OrganizationManagement,
            helpdesk: Module.Helpdesk,
            helpdesk_ticket: Module.Helpdesk,
            helpdesk_settings: Module.Helpdesk,
            flight_booking: Module.FlightBooking,
            new_flight_booking: Module.FlightBooking,
            flight_analytics: Module.FlightBooking,
            flight_tickets: Module.FlightBooking,
            flight_reminders: Module.FlightBooking,
            food_token: Module.FoodToken,
            token_generator: Module.FoodToken,
            token_scanner: Module.FoodToken,
            token_reports: Module.FoodToken,
            students: Module.FoodToken,
        };

        const requiredModule = moduleAccess[newView];
        if (newView !== 'public_request' && requiredModule) {
            let requiredPermission: Permission = 'read';
            if (['register', 'add_employee', 'new_booking', 'scan', 'generate_qr', 'workflow_builder', 'helpdesk_ticket', 'helpdesk_settings'].includes(newView)) {
                 if (newView === 'new_booking' && editingBooking) {
                    requiredPermission = 'update';
                 } else if (newView === 'helpdesk_ticket' && editingHelpdeskTicketId) {
                    requiredPermission = 'update';
                 } else if (newView === 'helpdesk_settings') {
                    requiredPermission = 'update';
                 }
                 else {
                    requiredPermission = 'create';
                 }
            }
             if (!hasPermission(requiredModule, requiredPermission)) {
                setView('access_denied');
                return;
             }
        }
        
        if (newView === 'new_booking' && view !== 'bookings') {
            setEditingBooking(null);
        }
        
        if (newView !== 'helpdesk_ticket') {
            setEditingHelpdeskTicketId(null);
        }

        setSelectedPass(null);
        setSelectedEmployeePass(null);
        setScannedPass(null);
        setScanError(null);
        setView(newView);
        setIsSidebarOpen(false);
    };

    const handleLogin = (user: User) => {
        setLoggedInUser(user);
        // The useMockData hook will automatically set the initial selection
        
        // Check if user is Food Token Scanner or Institution Manager
        const firstCompanyId = user.accessibleCompanyIds[0];
        const roleIds = user.companyRoles[firstCompanyId] || [];
        
        if (roleIds.includes('role-food-scanner')) {
            setView('food_tokens_scanner');
        } else if (roleIds.includes('role-food-institution')) {
            setView('food_tokens_institution');
        } else {
            setView('dashboard');
        }
    };

    const handleLogout = () => {
        setLoggedInUser(null);
        setView('login');
    };
    
    const handleScan = (qrText: string) => {
        try {
            // Validate and sanitize input
            if (!qrText || typeof qrText !== 'string' || qrText.length > 1000) {
                setScanError('Invalid QR code format');
                setScannedPass(null);
                return;
            }
            
            let passId = qrText.trim();
            console.log('QR Scanned:', sanitizeForLog(qrText));
            
            // Try to parse as JSON first (for structured QR codes)
            try {
                const qrData = JSON.parse(qrText);
                // Validate JSON structure
                if (qrData && typeof qrData === 'object') {
                    if (qrData.passId && typeof qrData.passId === 'string') {
                        passId = qrData.passId;
                    } else if (qrData.id && typeof qrData.id === 'string') {
                        passId = qrData.id;
                    } else if (qrData.pass_id && typeof qrData.pass_id === 'string') {
                        passId = qrData.pass_id;
                    }
                }
                console.log('JSON parsed passId:', sanitizeForLog(passId));
            } catch {
                // Not JSON, continue with other parsing methods
            }
            
            // If QR contains URL with passId parameter
            if (qrText.includes('passId=')) {
                try {
                    const url = new URL(qrText.startsWith('http') ? qrText : `http://localhost${qrText}`);
                    passId = url.searchParams.get('passId') || qrText;
                } catch {
                    // Fallback: extract passId using string methods
                    const match = qrText.match(/passId=([^&]+)/);
                    passId = match ? match[1] : qrText;
                }
                console.log('URL parsed passId:', sanitizeForLog(passId));
            }
            
            console.log('Final passId to search:', sanitizeForLog(passId));
            console.log('Available visitor passes:', allVisitorPasses.map(p => ({ id: sanitizeForLog(p.pass.id), number: sanitizeForLog(p.pass.passNumber), name: sanitizeForLog(p.visitor.name) })));
            console.log('Available employee passes:', allEmployeePasses.map(p => ({ id: sanitizeForLog(p.id), number: sanitizeForLog(p.passNumber), name: sanitizeForLog(p.employee.name) })));
            
            // Search visitor passes by multiple criteria
            const visitorPass = allVisitorPasses.find(p => {
                const pid = passId.toLowerCase();
                return (
                    p.pass.id.toLowerCase() === pid ||
                    p.pass.passNumber.toLowerCase() === pid ||
                    p.visitor.id.toLowerCase() === pid ||
                    // Handle request-generated passes (p-req-pr-1 format)
                    (p.pass.id.includes('req') && pid.includes('req') && p.pass.id.includes(pid.split('-').pop() || '')) ||
                    // Partial match for complex IDs
                    p.pass.id.includes(pid) || p.visitor.id.includes(pid)
                );
            });
            if (visitorPass) {
                console.log('✅ Found visitor pass:', visitorPass);
                setScannedPass({ pass: visitorPass.pass, principal: visitorPass.visitor, vehicle: visitorPass.vehicle, type: 'visitor', companyId: visitorPass.companyId });
                setScanError(null);
                return;
            }

            const employeePass = allEmployeePasses.find(p => {
                const pid = passId.toLowerCase();
                return (
                    p.id.toLowerCase() === pid ||
                    p.passNumber.toLowerCase() === pid ||
                    p.employee.id.toLowerCase() === pid ||
                    // Partial match for complex IDs
                    p.id.includes(pid) || p.employee.id.includes(pid)
                );
            });
            if (employeePass) {
                console.log('✅ Found employee pass:', employeePass);
                setScannedPass({ pass: employeePass, principal: employeePass.employee, vehicle: employeePass.vehicle, type: 'employee', companyId: employeePass.companyId });
                setScanError(null);
                return;
            }
            
            console.log('❌ No pass found for:', sanitizeForLog(passId));
            const availablePasses = [...allVisitorPasses.map(p => `${sanitizeForLog(p.pass.passNumber)}(${sanitizeForLog(p.pass.id)})`), ...allEmployeePasses.map(p => `${sanitizeForLog(p.passNumber)}(${sanitizeForLog(p.id)})`)]; 
            console.log('Available passes:', availablePasses);
            setScanError(`Pass not found. Scanned: "${passId}". Try: TEST123, V1000, or generate a new pass.`);
            setScannedPass(null);
        } catch (error) {
            console.error('QR scan error:', error);
            setScanError('Invalid QR code format');
            setScannedPass(null);
        }
    };

    const handleManualSearch = (term: string) => {
        const termLower = term.toLowerCase();
        const visitorPass = allVisitorPasses.find(p => p.visitor.name.toLowerCase().includes(termLower) || p.pass.passNumber.toLowerCase() === termLower || p.vehicle?.licensePlate.toLowerCase() === termLower);
        if (visitorPass) {
            handleScan(visitorPass.pass.id);
            return;
        }

        const employeePass = allEmployeePasses.find(p => p.employee.name.toLowerCase().includes(termLower) || p.passNumber.toLowerCase() === termLower || p.vehicle?.licensePlate.toLowerCase() === termLower);
         if (employeePass) {
            handleScan(employeePass.id);
            return;
        }

        setScanError(`No pass found for "${term}".`);
        setScannedPass(null);
    };
    
    const handleEditBooking = (booking: Booking) => {
        setEditingBooking(booking);
        handleNavigate('new_booking');
    };

    const handleDeleteBooking = (bookingId: string) => {
        if (window.confirm('Are you sure you want to delete this booking? This action cannot be undone.')) {
            setBookings(prev => prev.filter(b => b.id !== bookingId));
            addNotification('Booking deleted successfully.', 'success');
        }
    };
    
    const handleUpdateProfile = (updatedUser: User) => {
        setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
        if (loggedInUser?.id === updatedUser.id) {
            setLoggedInUser(updatedUser);
        }
        addNotification("Profile updated successfully.", "success");
        setIsProfileModalOpen(false);
    };
    
    const companyForPass = (pass: any): Company | undefined => {
        const companyId = pass?.companyId;
        return companies.find(c => c.id === companyId);
    };

    const processWorkflowSteps = (steps: WorkflowStep[], booking: Booking): { actionTaken: boolean, actionType?: WorkflowActionType } => {
        for (const step of steps) {
            if (step.type === WorkflowStepType.Action) {
                // Return the first action encountered
                return { actionTaken: true, actionType: step.actionType };
            }
            if (step.type === WorkflowStepType.Condition) {
                const conditionMet = step.conditions.every(condition => {
                    const bookingValue = (booking as any)[condition.field]?.toString().toLowerCase();
                    const conditionValue = condition.value.toLowerCase();

                    switch (condition.operator) {
                        case WorkflowConditionOperator.Equals: return bookingValue === conditionValue;
                        case WorkflowConditionOperator.Contains: return bookingValue?.includes(conditionValue);
                        case WorkflowConditionOperator.NotEquals: return bookingValue !== conditionValue;
                        default: return false;
                    }
                });
                
                const branchToFollow = conditionMet ? step.yesSteps : step.noSteps;
                const result = processWorkflowSteps(branchToFollow, booking);
                if (result.actionTaken) {
                    return result; // Propagate action up
                }
            }
        }
        return { actionTaken: false };
    };

    const applyWorkflow = (booking: Booking): Booking => {
        const applicableWorkflows = workflows.filter(
            w => w.isEnabled && w.trigger === WorkflowTriggerType.NewHallBooking && w.companyId === booking.companyId
        );

        for (const workflow of applicableWorkflows) {
            const result = processWorkflowSteps(workflow.steps, booking);
            if (result.actionTaken) {
                if (result.actionType === WorkflowActionType.AutoApprove) {
                    addNotification(`Booking auto-approved by workflow: "${workflow.name}".`, 'success');
                    return { ...booking, status: BookingStatus.Confirmed };
                }
                if (result.actionType === WorkflowActionType.AutoReject) {
                    addNotification(`Booking auto-rejected by workflow: "${workflow.name}".`, 'success');
                    return { ...booking, status: BookingStatus.Cancelled };
                }
                // If other actions, we might just return the original booking
            }
        }
        return booking; // No changes
    };
    
    const handleEditWorkflow = (workflowId: string) => {
        setEditingWorkflowId(workflowId);
        handleNavigate('workflow_builder');
    };
    
    const handleCreateWorkflow = () => {
        setEditingWorkflowId(null);
        handleNavigate('workflow_builder');
    };
    
    const handleViewHelpdeskTicket = (ticketId: string) => {
        setEditingHelpdeskTicketId(ticketId);
        handleNavigate('helpdesk_ticket');
    };
    
    const handleCreateHelpdeskTicket = () => {
        setEditingHelpdeskTicketId(null);
        handleNavigate('helpdesk_ticket');
    };

    const handleDeleteHelpdeskTicket = (ticketId: string) => {
        if (window.confirm('Are you sure you want to delete this ticket?')) {
            setHelpdeskTickets(prev => prev.filter(t => t.id !== ticketId));
            addNotification('Ticket deleted successfully.', 'success');
        }
    };

    const renderPassDisplay = () => {
        const passDetails = selectedPass || selectedEmployeePass;
        if (!passDetails) return null;

        const isVisitor = 'visitor' in passDetails;
        const company = companyForPass(passDetails);
        const baseUrl = (() => {
            try {
                return localStorage.getItem('settings.qrBaseUrl') || window.location.origin;
            } catch {
                return window.location.origin;
            }
        })();
        const pass = isVisitor ? (passDetails as PassWithDetails).pass : (passDetails as EmployeePassWithDetails).pass;
        const principal = isVisitor ? (passDetails as PassWithDetails).visitor : (passDetails as EmployeePassWithDetails).employee;
        const vehicle = passDetails.vehicle;
        const checkinUrl = `${baseUrl}/?passId=${pass.passNumber}`;

        const generatePassImage = (): Promise<Blob | null> => {
            return new Promise(async (resolve) => {
                try {
                    const canvas = document.createElement('canvas');
                    const ctx = canvas.getContext('2d');
                    if (!ctx) return resolve(null);
                    
                    canvas.width = 400; canvas.height = 650;
                    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 400, 650);
                    
                    // Header
                    ctx.fillStyle = '#160eafff';
                    ctx.fillRect(0, 0, 400, 80);
                    ctx.fillStyle = '#ffffff';
                    ctx.font = 'bold 20px sans-serif';
                    ctx.textAlign = 'center';
                    ctx.fillText(sanitizeForHTML(company?.name || 'Rathinam Portal'), 200, 30);
                    ctx.fillText(isVisitor ? 'Visitor Pass' : 'Employee Pass', 200, 60);
                    
                    // Name and details
                    ctx.fillStyle = '#1f2937';
                    ctx.font = 'bold 24px sans-serif';
                    ctx.fillText(sanitizeForHTML(principal.name), 200, 130);
                    ctx.font = '16px sans-serif';
                    ctx.fillText(sanitizeForHTML(isVisitor ? (principal as Visitor).company : (principal as Employee).department), 200, 160);
                    ctx.fillText(`Pass: ${sanitizeForHTML(pass.passNumber)}`, 200, 190);
                    
                    // Generate QR code with pass data
                    const passData = {
                        passId: pass.passNumber,
                        name: principal.name,
                        type: isVisitor ? 'visitor' : 'employee',
                        validUntil: pass.validUntil.toISOString()
                    };
                    
                    // Generate QR code PNG with error handling and SSRF protection
                    try {
                        const allowedHosts = ['localhost', '127.0.0.1'];
                        const apiBaseUrl = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3001';
                        try {
                            const url = new URL(apiBaseUrl);
                            if (!allowedHosts.includes(url.hostname)) {
                                throw new Error('Invalid API host');
                            }
                        } catch (urlError) {
                            console.error('Invalid API URL:', sanitizeForLog(apiBaseUrl));
                            throw new Error('Invalid API configuration');
                        }
                        const qrResponse = await fetch(`${apiBaseUrl}/api/visitor/qr/generate?` + new URLSearchParams({
                            passId: sanitizeForHTML(passData.passId),
                            name: sanitizeForHTML(passData.name),
                            vehicle: sanitizeForHTML(vehicle?.licensePlate || ''),
                            purpose: sanitizeForHTML(isVisitor ? (principal as Visitor).purpose : 'Employee Access')
                        }));
                    
                        if (qrResponse.ok) {
                        const qrBlob = await qrResponse.blob();
                        const qrImg = new Image();
                        qrImg.onload = () => {
                            // Draw QR code
                            ctx.drawImage(qrImg, 100, 220, 200, 200);
                            
                            // Additional details
                            ctx.font = '14px sans-serif';
                            ctx.fillText(`Valid Until: ${pass.validUntil.toLocaleString()}`, 200, 450);
                            if (vehicle) {
                                ctx.fillText(`Vehicle: ${vehicle.licensePlate}`, 200, 480);
                            }
                            
                            canvas.toBlob(resolve, 'image/png');
                        };
                        qrImg.src = URL.createObjectURL(qrBlob);
                        } else {
                            // Fallback without QR
                            ctx.fillText('QR Code Generation Failed', 200, 320);
                            canvas.toBlob(resolve, 'image/png');
                        }
                    } catch (apiError) {
                        console.error('QR API error:', apiError);
                        ctx.fillText('QR Code Generation Failed', 200, 320);
                        canvas.toBlob(resolve, 'image/png');
                    }
                } catch (error) {
                    console.error('Error generating pass image:', error);
                    resolve(null);
                }
            });
        };

        const passProps = {
            title: isVisitor ? "Visitor Pass" : ((pass as any).type === 'temporary' ? 'Temporary Gate Pass' : 'Employee Pass'),
            companyName: company?.name || "Rathinam Portal",
            qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(sanitizeForHTML(pass.passNumber))}`,
            passNumber: pass.passNumber,
            validUntil: pass.validUntil,
            photoUrl: principal.photoUrl || `https://api.dicebear.com/8.x/initials/png?seed=${encodeURIComponent(principal.name)}`,
            name: principal.name,
            subtitle: isVisitor ? (principal as Visitor).company : (principal as Employee).department,
            infoRows: [
                isVisitor && { icon: BuildingOfficeIcon, label: "Whom to Meet", value: (principal as Visitor).whomToMeet },
                isVisitor && { icon: BuildingOfficeIcon, label: "Department", value: (principal as Visitor).department, style: { opacity: 0 } },
                !isVisitor && { icon: UsersIcon, label: "License No.", value: (principal as Employee).licenseNumber || 'N/A' },
                vehicle && { icon: CarIcon, label: "License Plate", value: vehicle.licensePlate, mono: true },
                vehicle && { icon: CarIcon, label: "Vehicle Type", value: vehicle.type, style: { opacity: 0 } },
            ].filter(Boolean) as any[],
            onDone: () => { setSelectedPass(null); setSelectedEmployeePass(null); handleNavigate('dashboard'); },
            shareUrl: checkinUrl,
            shareDetails: {
                whatsAppNumber: principal.mobileNumber,
                whatsAppMessage: `Hello ${principal.name},\nHere is your pass for ${company?.name || 'Rathinam Portal'}.\nPass Number: ${pass.passNumber}\nValid Until: ${pass.validUntil.toLocaleString()}\nCheck-in link: ${checkinUrl}`
            },
            onGenerateImage: generatePassImage,
        };

        return <GenericPassDisplay {...passProps} />;
    };


    const renderView = () => {
        if (selectedPass || selectedEmployeePass) {
            return renderPassDisplay();
        }

        switch (view) {
            case 'dashboard':
// FIX: The `setVisitors` function from `useMockData` is buggy and expects an array, not an updater function. Using `setVisitorPasses` to update the source of truth data instead.
                return <Dashboard stats={stats} recentVisitors={visitors.slice(0, 5)} activePasses={activePasses} visitorTrends={visitorTrends} topVisitor={topVisitor} onNavigate={handleNavigate} onToggleStar={(visitorId) => {
                    setVisitorPasses(prev => prev.map(p => p.visitor.id === visitorId ? { ...p, visitor: { ...p.visitor, isStarred: !p.visitor.isStarred } } : p));
                }} companies={companies} />;

            case 'register':
                return <VisitorRegistration onRegister={(pass) => {
                    setVisitorPasses(prev => [...prev, pass]);
// FIX: The `setVisitors` function call was incorrect and redundant. `setVisitorPasses` already updates the underlying data for the `visitors` list.
                    setSelectedPass(pass);
                }} onBack={() => handleNavigate('dashboard')} activeCompanyId={activeCompanyId!} />;
            case 'scan':
                return (
                    <div className="space-y-6">
                        <QRScanner 
                            onScanSuccess={(text) => {
                                handleScan(text);
                            }} 
                            onScanError={(err) => { setScanError(err); setScannedPass(null); }}
                            onManualSearch={handleManualSearch}
                            onBack={() => handleNavigate('dashboard')}
                            onCheckOut={(passId) => addNotification(`Pass ${passId} checked out.`, 'success')}
                            onReCheckIn={(passId) => addNotification(`Pass ${passId} checked in again.`, 'success')}
                            onUpdatePass={() => {}}
                            scannedPass={scannedPass}
                            scanError={scanError}
                            companies={companies}
                        />

                    </div>
                );
            case 'visitors':
// FIX: Switched from the buggy `setVisitors` to `setVisitorPasses` to correctly update the source data without side effects.
                return <VisitorList visitors={visitors} onUpdateVisitor={(visitor) => {
                    setVisitorPasses(prev => prev.map(p => p.visitor.id === visitor.id ? { ...p, visitor } : p));
                    addNotification("Visitor updated successfully.", "success");
                }} onDeleteVisitor={(visitorId) => {
// FIX: Switched from the buggy `setVisitors` to `setVisitorPasses` to correctly update the source data without side effects.
                    setVisitorPasses(prev => prev.filter(p => p.visitor.id !== visitorId));
                    addNotification("Visitor deleted successfully.", "success");
                }} onShowPass={(visitorId) => {
                    const pass = visitorPasses.find(p => p.visitor.id === visitorId);
                    if (pass) setSelectedPass(pass);
                    else addNotification("No pass found for this visitor.", "error");
                }} hasPermission={hasPermission} addNotification={addNotification} companies={companies} />;
            case 'employees':
                 return <EmployeeList 
                    employees={employees} 
// FIX: Switched from the buggy `setEmployees` to `setEmployeePasses` to correctly update the source data without side effects.
                    onUpdateEmployee={(emp) => {
                        setEmployeePasses(prev => prev.map(p => p.employee.id === emp.id ? { ...p, employee: emp } : p));
                        addNotification("Employee updated.", "success");
                    }} 
// FIX: Switched from the buggy `setEmployees` to `setEmployeePasses` to correctly delete from the source data without side effects.
                    onDeleteEmployee={(empId) => {
                        setEmployeePasses(prev => prev.filter(p => p.employee.id !== empId));
                        addNotification("Employee deleted.", "success");
                    }} 
// FIX: Switched from `setEmployees` to `setEmployeePasses` and added logic to create a new permanent pass for the new employee.
                    onAddEmployee={(emp) => {
                        setEmployeePasses(prev => [...prev, {
                            id: `ep-${Date.now()}`,
                            passNumber: `E${String(1001 + prev.length)}`,
                            employee: emp,
                            vehicle: emp.vehicleLicensePlate ? {
                                id: `veh-e-${Date.now()}`,
                                licensePlate: emp.vehicleLicensePlate,
                                type: emp.vehicleType || 'Unknown',
                                employeeId: emp.id,
                            } : undefined,
                            type: 'permanent',
                            status: 'active',
                            startDate: new Date(),
                            expiryDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)),
                            companyId: emp.companyId,
                        }]);
                        addNotification("Employee added successfully.", "success");
                    }}
                    onShowPass={(empId) => {
                        const pass = employeePasses.find(p => p.employee.id === empId);
                        if (pass) {
                            const passDetails: EmployeePassWithDetails = {
                                pass: {
                                    id: pass.id,
                                    employeeId: pass.employee.id,
                                    passNumber: pass.passNumber,
                                    type: pass.type,
                                    validUntil: pass.expiryDate,
                                    status: pass.status,
                                },
                                employee: pass.employee,
                                vehicle: pass.vehicle,
                                companyId: pass.companyId,
                            };
                            setSelectedEmployeePass(passDetails);
                        } else addNotification("No permanent pass found.", "error");
                    }} 
                    hasPermission={hasPermission} 
                    addNotification={addNotification}
                    activeCompanyId={activeCompanyId!}
                    companies={companies}
                    organizations={organizations}
                    currentUser={currentUser!}
                />;
            case 'gate_pass':
                return <GatePassPage
                    passRequests={passRequests}
                    onUpdateRequestStatus={(id, status) => {
                        setPassRequests(prev => prev.map(r => r.id === id ? {...r, status} : r));
                        addNotification(`Request ${status}.`, "success");
                    }}
                    employees={employees}
                    onGeneratePass={(passDetails) => {
                        setEmployeePasses(prev => [...prev, {
                            id: passDetails.pass.id,
                            passNumber: passDetails.pass.passNumber,
                            employee: passDetails.employee,
                            vehicle: passDetails.vehicle,
                            type: passDetails.pass.type,
                            status: passDetails.pass.status,
                            startDate: passDetails.pass.checkInTime || new Date(),
                            expiryDate: passDetails.pass.validUntil,
                            companyId: passDetails.companyId
                        }]);
                        setSelectedEmployeePass(passDetails);
                        addNotification("Temporary pass generated.", "success");
                    }}
                    onGenerateVisitorPassFromRequest={(request: PassRequest) => {
                        const visitDate = new Date(request.visitDate);
                        const passEndTime = new Date(new Date(visitDate).setHours(23, 59, 59, 999));
                        
                        const now = new Date();
            
                        const visitor: Visitor = {
                            id: `v-req-${request.id}`,
                            name: request.visitorName,
                            contact: request.visitorContact,
                            mobileNumber: request.visitorMobileNumber,
                            company: request.visitorCompany,
                            purpose: request.purpose,
                            whomToMeet: request.requesterName,
                            department: request.requesterContact,
                            checkInTime: now,
                            photoUrl: request.visitorPhotoUrl,
                            isStarred: false,
                            companyId: request.companyId,
                        };
            
                        const passDetails: PassWithDetails = {
                            visitor,
                            pass: {
                                id: `p-req-${request.id}`,
                                passNumber: `V${String(Math.floor(Math.random() * 9000) + 1000)}`,
                                validUntil: passEndTime,
                                status: 'active',
                                checkInTime: now,
                            },
                            vehicle: (request.vehicleLicensePlate && request.vehicleType) ? {
                                id: `veh-req-${request.id}`,
                                licensePlate: request.vehicleLicensePlate,
                                type: request.vehicleType,
                                visitorId: visitor.id,
                                vehiclePhotoUrl: request.vehiclePhotoUrl
                            } : undefined,
                            companyId: request.companyId,
                        };
                        
                        const existingPass = allVisitorPasses.find(p => p.pass.id === passDetails.pass.id);
                        if (existingPass) {
                            setSelectedPass(existingPass);
                            addNotification("Pass already generated. Displaying existing pass.", "success");
                        } else {
                            setVisitorPasses(prev => [...prev, passDetails]);
                            setSelectedPass(passDetails);
                            addNotification("Visitor pass generated successfully.", "success");
                        }
                    }}
                    onNavigate={handleNavigate}
                    hasPermission={hasPermission}
                    addNotification={addNotification}
                    activeCompanyId={activeCompanyId!}
                    companies={companies}
                />;
            case 'generate_qr':
                return <QRCodeGenerator onBack={() => handleNavigate('gate_pass')} />;
            case 'halls':
                return <HallManagement halls={halls} onUpdateHalls={setHalls} hasPermission={hasPermission} addNotification={addNotification} activeCompanyId={activeCompanyId!} />;
            case 'new_booking':
                return <HallBooking halls={halls} allBookings={allBookings} bookingToEdit={editingBooking} onSubmit={(booking) => {
                    const newBooking = applyWorkflow(booking);
                    if (editingBooking) {
                        setBookings(prev => prev.map(b => b.id === newBooking.id ? newBooking : b));
                        addNotification('Booking updated successfully.', 'success');
                    } else {
                        setBookings(prev => [...prev, newBooking]);
                        if (newBooking.status === booking.status) {
                             addNotification('Booking submitted for approval.', 'success');
                        }
                    }
                    handleNavigate('bookings');
                }} onBack={() => handleNavigate('bookings')} activeCompanyId={activeCompanyId!} currentUser={currentUser!} />;
            case 'bookings':
                return <HallBookingList 
                            bookings={bookings.map(b => ({ booking: b, hall: halls.find(h => h.id === b.hallId)! })).filter(item => item.hall)} 
                            onUpdateBookingStatus={(bookingId, status) => {
                                setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status } : b));
                                addNotification('Booking status updated.', 'success');
                            }}
                            onEditBooking={handleEditBooking}
                            onDeleteBooking={handleDeleteBooking}
                            hasPermission={hasPermission}
                            addNotification={addNotification}
                            companies={companies}
                        />;
            case 'reports':
                return <Reports 
                    visitors={allVisitors} 
                    employees={allEmployees} 
                    visitorPasses={allVisitorPasses} 
                    employeePasses={allEmployeePasses} 
                    hallBookings={allBookings.map(b => ({ booking: b, hall: halls.find(h => h.id === b.hallId)! })).filter(item => item.hall)} 
                    flightBookings={[]}
                    foodTokens={[]}
                    currentUser={currentUser!}
                    hasPermission={hasPermission}
                />;
            case 'users':
                return <UserManagement 
                    users={users} 
                    allUsers={allUsers}
                    roles={roles}
                    allRoles={allRoles}
                    companies={companies}
                    onUpdateUsers={setUsers} 
                    onUpdateRoles={setRoles}
                    hasPermission={hasPermission}
                    addNotification={addNotification}
                    activeCompanyId={activeCompanyId!}
                />;
            case 'settings':
                return <Settings onNavigate={handleNavigate} currentUser={currentUser!} />;
            case 'sso_settings':
                return <SsoSettings onBack={() => handleNavigate('settings')} addNotification={addNotification} hasPermission={hasPermission} />;
            case 'organization_management':
                return <OrganizationManagement organizations={organizations} companies={companies} onUpdateOrganizations={setOrganizations} onUpdateCompanies={setCompanies} currentUser={currentUser!} onBack={() => handleNavigate('settings')} addNotification={addNotification} />;
            case 'workflow_management':
                 return <WorkflowManagement workflows={workflows} onUpdateWorkflows={setWorkflows} onEditWorkflow={handleEditWorkflow} onCreateWorkflow={handleCreateWorkflow} hasPermission={hasPermission} addNotification={addNotification} />;
            case 'workflow_builder':
                 const workflowToEdit = editingWorkflowId ? workflows.find(w => w.id === editingWorkflowId) : undefined;
                 return <WorkflowBuilder 
                    workflow={workflowToEdit}
                    onSave={(wf) => {
                        if(editingWorkflowId) {
                            setWorkflows(prev => prev.map(w => w.id === editingWorkflowId ? wf : w));
                        } else {
                            setWorkflows(prev => [...prev, {...wf, id: `wf-${Date.now()}`}]);
                        }
                        addNotification("Workflow saved successfully.", "success");
                        handleNavigate('workflow_management');
                    }}
                    onBack={() => handleNavigate('workflow_management')}
                    activeCompanyId={activeCompanyId!}
                    addNotification={addNotification}
                 />;
             case 'helpdesk':
                 return <Helpdesk tickets={helpdeskTickets} users={users} currentUser={currentUser!} hasPermission={hasPermission} addNotification={addNotification} onCreateTicket={handleCreateHelpdeskTicket} onViewTicket={handleViewHelpdeskTicket} onDeleteTicket={handleDeleteHelpdeskTicket} />;
             case 'helpdesk_ticket':
                 const ticketToEdit = editingHelpdeskTicketId ? helpdeskTickets.find(t => t.id === editingHelpdeskTicketId) : null;
                 const isManager = hasPermission(Module.Helpdesk, 'approve');

                 return <HelpdeskTicketForm 
                    ticket={ticketToEdit}
                    onSave={(ticketData) => {
                        if (editingHelpdeskTicketId) {
                            setHelpdeskTickets(prev => prev.map(t => t.id === ticketData.id ? ticketData : t));
                        } else {
                            setHelpdeskTickets(prev => [...prev, ticketData]);
                        }
                        addNotification("Ticket saved.", "success");
                        handleNavigate('helpdesk');
                    }}
                    onBack={() => handleNavigate('helpdesk')}
                    currentUser={currentUser!}
                    agents={helpdeskAgents}
                    canUpdate={hasPermission(Module.Helpdesk, 'update')}
                    isManager={isManager}
                    users={users}
                    activeCompanyId={activeCompanyId!}
                    categories={helpdeskCategories}
                    companies={companies}
                    slaPolicies={slaPolicies}
                 />;
            case 'helpdesk_settings':
                return <HelpdeskSettings 
                    categories={helpdeskCategories} 
                    onUpdateCategories={handleUpdateCategories} 
                    onBack={() => handleNavigate('settings')} 
                    hasPermission={hasPermission}
                    addNotification={addNotification}
                    users={users}
                    allUsers={allUsers}
                    roles={roles}
                    allRoles={allRoles}
                    onUpdateUsers={setUsers}
                    onUpdateRoles={setRoles}
                    activeCompanyId={activeCompanyId!}
                    slaPolicies={slaPolicies}
                    onUpdateSlaPolicies={updateSlaPolicies}
                />;
            case 'flight_booking':
                return <FlightBookingManagement onNavigate={handleNavigate} />;
            case 'flight_booking_management':
                return <FlightManagementSettings onNavigate={handleNavigate} />;
            case 'new_flight_booking':
                return <FlightBookingManagement onNavigate={handleNavigate} />;
            case 'flight_analytics':
                return <div className="p-8 text-center"><h2 className="text-2xl font-bold">Flight Analytics Dashboard</h2><p className="text-gray-600 mt-2">Coming Soon...</p></div>;
            case 'flight_tickets':
                return <div className="p-8 text-center"><h2 className="text-2xl font-bold">Flight Tickets</h2><p className="text-gray-600 mt-2">Coming Soon...</p></div>;
            case 'flight_reminders':
                return <div className="p-8 text-center"><h2 className="text-2xl font-bold">Travel Reminders</h2><p className="text-gray-600 mt-2">Coming Soon...</p></div>;
            case 'students':
                console.log('Rendering Students component with data:', students);
                return <Students 
                    students={students} 
                    onUpdateStudents={setStudents}
                    hasPermission={hasPermission}
                    addNotification={addNotification}
                    activeCompanyId={activeCompanyId!}
                    companies={companies}
                    currentUser={currentUser!}
                />;
            case 'food_token':
            case 'food_tokens_admin':
            case 'food_tokens_scanner':
            case 'food_tokens_institution':
            case 'food_tokens_student':
            case 'token_generator':
            case 'token_scanner':
            case 'token_reports':
            case 'food_token_settings':
                return <FoodTokenManagement 
                    currentUser={currentUser}
                    hasPermission={hasPermission}
                    addNotification={addNotification}
                    onNavigate={handleNavigate}
                    initialView={view}
                />;
            case 'access_denied':
                return <AccessDenied onNavigateDashboard={() => handleNavigate('dashboard')} />;
            default:
                return <div>View not found</div>;
        }
    };
    
    if (view === 'public_request') {
        return (
            <PublicPassRequest onSubmit={(request) => {
                setPassRequests(prev => [...prev, {
                    ...request,
                    id: `pr-${Date.now()}`,
                    status: PassRequestStatus.Pending
                }]);
            }} onBack={() => setView('login')} companies={companies} />
        );
    }
    
    if (view === 'login' || (!currentUser && view !== 'food_tokens_student')) {
        return <Login onLogin={handleLogin} onNavigatePublicRequest={() => handleNavigate('public_request')} onNavigateStudentLogin={() => handleNavigate('food_tokens_student')} users={allUsers} />;
    }

    return (
        <div className="flex h-screen bg-slate-100 dark:bg-slate-900 font-sans">
            {!['food_tokens_scanner', 'food_tokens_institution', 'food_tokens_student'].includes(view) && (
                <Sidebar 
                    user={currentUser} 
                    onNavigate={handleNavigate} 
                    onLogout={handleLogout} 
                    onOpenProfile={() => setIsProfileModalOpen(true)}
                    isSidebarOpen={isSidebarOpen}
                    setIsSidebarOpen={setIsSidebarOpen}
                />
            )}
            <div className="flex-1 flex flex-col overflow-hidden">
                {!['food_tokens_scanner', 'food_tokens_institution', 'food_tokens_admin', 'food_tokens_student'].includes(view) && (
                    <Header 
                        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} 
                        selection={selection!}
                        onSelectionChange={setSelection}
                        companies={companies}
                        organizations={organizations}
                    />
                )}
                <main className="flex-1 overflow-x-hidden overflow-y-auto p-4 md:p-8">
                    {renderView()}
                    {isProfileModalOpen && (
                        <Modal isOpen onClose={() => setIsProfileModalOpen(false)} title="My Profile">
                            <Profile 
                                user={loggedInUser!} 
                                onUpdateProfile={handleUpdateProfile} 
                                onClose={() => setIsProfileModalOpen(false)}
                            />
                        </Modal>
                    )}
                    {selectedHall && (() => {
                        const modalTitle = `Hall Details - ${selectedHall.name}`;
                        const placeholderUrl = `https://via.placeholder.com/400x200/818cf8/ffffff?text=${encodeURIComponent(selectedHall.name)}`;
                        return (
                            <Modal isOpen onClose={() => setSelectedHall(null)} title={modalTitle}>
                                <div className="space-y-6">
                                    <div className="relative h-48 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg overflow-hidden">
                                        <img 
                                            src={selectedHall.photoUrl || placeholderUrl}
                                            alt={selectedHall.name}
                                            className="w-full h-full object-cover"
                                            onError={(e) => {
                                            try {
                                                const target = e.target as HTMLImageElement;
                                                const hallName = selectedHall?.name || 'Hall';
                                                target.src = `https://via.placeholder.com/400x200/818cf8/ffffff?text=${encodeURIComponent(hallName)}`;
                                            } catch (error) {
                                                console.error('Error handling image fallback:', error);
                                            }
                                        }}
                                    />
                                    <div className="absolute inset-0 bg-black/20"></div>
                                </div>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="flex items-center gap-3">
                                        <UsersIcon className="w-6 h-6 text-indigo-600" />
                                        <div>
                                            <p className="text-sm text-gray-500 dark:text-gray-400">Capacity</p>
                                            <p className="font-semibold text-gray-800 dark:text-gray-200">{selectedHall.capacity} people</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <BuildingOfficeIcon className="w-6 h-6 text-indigo-600" />
                                        <div>
                                            <p className="text-sm text-gray-500 dark:text-gray-400">Company</p>
                                            <p className="font-semibold text-gray-800 dark:text-gray-200">{companies.find(c => c.id === selectedHall.companyId)?.name || 'Unknown'}</p>
                                        </div>
                                    </div>
                                </div>
                                
                                <div>
                                    <h4 className="font-semibold text-gray-800 dark:text-gray-200 mb-3">Available Amenities</h4>
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                                        {selectedHall.amenities.map((amenity, index) => (
                                            <div key={index} className="flex items-center gap-2 p-2 bg-gray-50 dark:bg-gray-700 rounded-lg">
                                                <span className="text-lg">{getAmenityIcon(amenity)}</span>
                                                <span className="text-sm text-gray-700 dark:text-gray-300">{amenity}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                
                                <div className="flex justify-end space-x-3 pt-4 border-t">
                                    <button
                                        onClick={() => setSelectedHall(null)}
                                        className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                                    >
                                        Close
                                    </button>
                                    <button
                                        onClick={() => {
                                            setSelectedHall(null);
                                            handleNavigate('new_booking');
                                        }}
                                        className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition"
                                    >
                                        Book This Hall
                                    </button>
                                </div>
                            </div>
                            </Modal>
                        );
                    })()}
                </main>
            </div>
            {notifications.length > 0 && (
                <div className="fixed top-5 right-5 z-50 space-y-2">
                    {notifications.map(n => {
                        const bgColor = n.type === 'success' ? 'bg-green-500' : 'bg-red-500';
                        return (
                            <div key={n.id} className={`px-4 py-2 rounded-md shadow-lg text-white ${bgColor}`}>
                                {n.message}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};


export default App;