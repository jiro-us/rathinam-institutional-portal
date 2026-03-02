import { useState, useMemo, useEffect } from 'react';
import type { AppStats, Visitor, PassWithDetails, VisitorTrendData, TopVisitor, Employee, PassRequest, User, Role, Hall, Booking, UnifiedEmployeePass, Organization, Company, UserWithRole, Workflow, WorkflowStep, HelpdeskTicket, TicketComment, SlaPolicy, Permission, TokenStudent } from '../types';
import { VisitorPurpose, PassRequestStatus, Module, BookingStatus, WorkflowTriggerType, WorkflowActionType, WorkflowConditionOperator, WorkflowStepType, TicketStatus, TicketPriority, QuotationStatus } from '../types';

const MOCK_ORGANIZATIONS_DATA: Organization[] = [
    { id: 'org-1', name: 'Rathinam Group', gstNumber: '33AAAAA0000A1Z5', address: 'Pollachi Main Road, Coimbatore' },
    { id: 'org-2', name: 'KGISL Group', gstNumber: '33BBBBB0000B1Z4', address: 'Saravanampatti, Coimbatore' },
];

const MOCK_COMPANIES_DATA: Company[] = [
    { id: 'c-1', name: 'Rathinam Techzone', organizationId: 'org-1', gstNumber: '33AAAAA1111A1Z5', address: 'Techzone Campus, Pollachi Road' },
    { id: 'c-2', name: 'Rathinam College', organizationId: 'org-1', gstNumber: '33AAAAA2222A1Z5', address: 'Arts College Campus, Pollachi Road' },
    { id: 'c-3', name: 'KGISL Institute of Technology', organizationId: 'org-2', gstNumber: '33BBBBB1111B1Z4', address: 'KGISL Campus, Saravanampatti' },
];

const MOCK_ROLES: Role[] = [
    {
        id: 'role-superadmin',
        name: 'Super Administrator',
        companyId: 'all',
        isSuperAdmin: true,
        permissions: {
             [Module.Dashboard]: ['read'],
            [Module.Visitors]: ['create', 'read', 'update', 'delete'],
            [Module.Employees]: ['create', 'read', 'update', 'delete'],
            [Module.Passes]: ['create', 'read', 'update', 'delete'],
            [Module.HallBooking]: ['create', 'read', 'update', 'delete'],
            [Module.Users]: ['create', 'read', 'update', 'delete'],
            [Module.Settings]: ['read', 'update'],
            [Module.Reports]: ['read'],
            [Module.OrganizationManagement]: ['create', 'read', 'update', 'delete'],
            [Module.SsoSettings]: ['read', 'update'],
            [Module.WorkflowManagement]: ['create', 'read', 'update', 'delete'],
            [Module.Helpdesk]: ['create', 'read', 'update', 'delete', 'approve'],
            [Module.FoodToken]: ['create', 'read', 'update', 'delete'],
            [Module.FlightBooking]: ['create', 'read', 'update', 'delete'],
        }
    },
    {
        id: 'role-c1-admin',
        name: 'Administrator',
        companyId: 'c-1',
        permissions: {
            [Module.Dashboard]: ['read'],
            [Module.Visitors]: ['create', 'read', 'update', 'delete'],
            [Module.Employees]: ['create', 'read', 'update', 'delete'],
            [Module.Passes]: ['create', 'read', 'update', 'delete'],
            [Module.HallBooking]: ['create', 'read', 'update', 'delete'],
            [Module.Users]: ['create', 'read', 'update', 'delete'],
            [Module.Settings]: ['read', 'update'],
            [Module.Reports]: ['read'],
            [Module.SsoSettings]: ['read', 'update'],
            [Module.WorkflowManagement]: ['create', 'read', 'update', 'delete'],
            [Module.Helpdesk]: ['create', 'read', 'update', 'delete', 'approve'],
            [Module.FoodToken]: ['create', 'read', 'update', 'delete'],
            [Module.FlightBooking]: ['create', 'read', 'update', 'delete'],
        }
    },
    {
        id: 'role-c1-security',
        name: 'Security',
        companyId: 'c-1',
        permissions: {
            [Module.Dashboard]: ['read'],
            [Module.Visitors]: ['create', 'read'],
            [Module.Employees]: ['read'],
            [Module.Passes]: ['read', 'update'],
        }
    },
    {
        id: 'role-helpdesk-manager-c1',
        name: 'Helpdesk Manager',
        companyId: 'c-1',
        permissions: {
            [Module.Helpdesk]: ['create', 'read', 'update', 'delete', 'approve'],
        }
    },
    {
        id: 'role-helpdesk-tech-c1',
        name: 'Helpdesk Technician',
        companyId: 'c-1',
        permissions: {
            [Module.Helpdesk]: ['read', 'update'],
        }
    },
    {
        id: 'role-c2-admin',
        name: 'College Admin',
        companyId: 'c-2',
        permissions: {
            [Module.Dashboard]: ['read'],
            [Module.Visitors]: ['read', 'update'],
            [Module.Employees]: ['read', 'update'],
            [Module.HallBooking]: ['create', 'read', 'update', 'delete'],
            [Module.Users]: ['read', 'update'],
            [Module.Reports]: ['read'],
            [Module.SsoSettings]: ['read', 'update'],
            [Module.WorkflowManagement]: ['create', 'read', 'update', 'delete'],
            [Module.Helpdesk]: ['create', 'read', 'update', 'delete', 'approve'],
            [Module.FoodToken]: ['create', 'read', 'update', 'delete'],
        }
    },
     {
        id: 'role-c2-staff',
        name: 'College Staff',
        companyId: 'c-2',
        permissions: {
            [Module.Dashboard]: ['read'],
            [Module.HallBooking]: ['create', 'read'],
            [Module.Helpdesk]: ['create', 'read'],
        }
    },
    {
        id: 'role-helpdesk-tech-c2',
        name: 'Helpdesk Technician',
        companyId: 'c-2',
        permissions: {
            [Module.Helpdesk]: ['read', 'update'],
        }
    },
    {
        id: 'role-c3-admin',
        name: 'KGISL Admin',
        companyId: 'c-3',
        permissions: {
            [Module.Dashboard]: ['read'],
            [Module.Visitors]: ['create', 'read', 'update', 'delete'],
            [Module.Employees]: ['create', 'read', 'update', 'delete'],
        }
    },
    {
        id: 'role-food-scanner',
        name: 'Food Token Scanner',
        companyId: 'c-1',
        permissions: {
            [Module.FoodToken]: ['read', 'update'],
        }
    },
    {
        id: 'role-food-institution',
        name: 'Food Token Institution Manager',
        companyId: 'c-1',
        permissions: {
            [Module.FoodToken]: ['create', 'read', 'update'],
        }
    }
];


const MOCK_USERS: User[] = [
    { id: 'user-0', name: 'Super Admin', email: 'superadmin@rathinam.com', photoUrl: 'https://i.pravatar.cc/150?u=superadmin', accessibleCompanyIds: ['c-1', 'c-2', 'c-3'], companyRoles: { 'c-1': ['role-superadmin'], 'c-2': ['role-superadmin'], 'c-3': ['role-superadmin'] }, mobileNumber: '9999999999', department: 'IT' },
    { id: 'user-1', name: 'Admin User', email: 'admin@rathinam.com', photoUrl: 'https://i.pravatar.cc/150?u=admin', accessibleCompanyIds: ['c-1', 'c-2'], companyRoles: { 'c-1': ['role-c1-admin', 'role-helpdesk-manager-c1'], 'c-2': ['role-c2-admin'] }, mobileNumber: '9876543210', department: 'Administration' },
    { id: 'user-2', name: 'Security Guard', email: 'security@rathinam.com', photoUrl: 'https://i.pravatar.cc/150?u=security', accessibleCompanyIds: ['c-1'], companyRoles: { 'c-1': ['role-c1-security'] }, mobileNumber: '8765432109', department: 'Security' },
    { id: 'user-3', name: 'Food Token Scanner', email: 'scanner@rathinam.com', photoUrl: 'https://i.pravatar.cc/150?u=scanner', accessibleCompanyIds: ['c-1'], companyRoles: { 'c-1': ['role-food-scanner'] }, mobileNumber: '9123456789', department: 'Canteen' },
    { id: 'user-4', name: 'Institution Token Manager', email: 'institution@rathinam.com', photoUrl: 'https://i.pravatar.cc/150?u=institution', accessibleCompanyIds: ['c-1'], companyRoles: { 'c-1': ['role-food-institution'] }, mobileNumber: '9234567890', department: 'RPS' },
    { id: 'user-5', name: 'College Staff Member', email: 'staff@rathinamcollege.com', photoUrl: 'https://i.pravatar.cc/150?u=staff', accessibleCompanyIds: ['c-2'], companyRoles: { 'c-2': ['role-c2-staff'] }, mobileNumber: '7654321098', department: 'Academics' },
    { id: 'user-6', name: 'KGISL Admin', email: 'admin@kgisl.com', photoUrl: 'https://i.pravatar.cc/150?u=kgisl', accessibleCompanyIds: ['c-3'], companyRoles: { 'c-3': ['role-c3-admin'] }, mobileNumber: '6543210987', department: 'KGISL Administration' },
];

const MOCK_VISITORS_DATA = (companies: Company[]): Visitor[] => Array.from({ length: 50 }, (_, i) => ({
  id: `v-${i + 1}`,
  name: `Visitor ${i + 1}`,
  contact: `visitor${i+1}@example.com`,
  mobileNumber: `98765432${i.toString().padStart(2, '0')}`,
  company: `Company ${i % 5 + 1}`,
  purpose: Object.values(VisitorPurpose)[i % 6],
  whomToMeet: `Employee ${i % 10 + 1}`,
  department: `Department ${i % 3 + 1}`,
  checkInTime: new Date(Date.now() - Math.random() * 1000 * 3600 * 24 * 7), // within the last week
  checkOutTime: i % 3 === 0 ? new Date(Date.now() - Math.random() * 1000 * 3600 * 12) : undefined,
  photoUrl: `https://i.pravatar.cc/150?u=visitor${i+1}`,
  isStarred: i % 10 === 0,
  companyId: companies[i % companies.length].id,
}));

const MOCK_EMPLOYEES_DATA = (companies: Company[]): Employee[] => Array.from({ length: 30 }, (_, i) => ({
    id: `e-${i + 1}`,
    name: `Employee ${i + 1}`,
    department: `Department ${i % 3 + 1}`,
    mobileNumber: `87654321${i.toString().padStart(2, '0')}`,
    photoUrl: `https://i.pravatar.cc/150?u=employee${i+1}`,
    licenseNumber: `DL${i.toString().padStart(6, '0')}`,
    vehicleLicensePlate: `TN 37 BZ ${i.toString().padStart(4, '0')}`,
    vehicleType: i % 2 === 0 ? 'Car' : 'Motorbike',
    companyId: companies[i % companies.length].id,
}));

const MOCK_PASS_REQUESTS_DATA = (companies: Company[]): PassRequest[] => Array.from({ length: 15 }, (_, i) => ({
    id: `pr-${i+1}`,
    visitorName: `Prospective Visitor ${i+1}`,
    visitorContact: `pvisitor${i+1}@example.com`,
    visitorMobileNumber: `76543210${i.toString().padStart(2, '0')}`,
    visitorCompany: `External Co ${i+1}`,
    purpose: Object.values(VisitorPurpose)[i % 6],
    visitDate: new Date(Date.now() + Math.random() * 1000 * 3600 * 24 * 5), // in the next 5 days
    requesterName: `Employee ${i % 10 + 1}`,
    requesterContact: `Department ${i % 3 + 1}`,
    status: Object.values(PassRequestStatus)[i % 3],
    visitorPhotoUrl: `https://i.pravatar.cc/150?u=pvisitor${i+1}`,
    companyId: companies[i % companies.length].id,
}));

const MOCK_HALLS: Hall[] = [
    { id: 'h-1', name: 'Main Auditorium', capacity: 500, amenities: ['Projector', 'Sound System', 'AC'], photoUrl: 'https://via.placeholder.com/300', companyId: 'c-1' },
    { id: 'h-2', name: 'Conference Hall A', capacity: 50, amenities: ['Projector', 'Whiteboard'], photoUrl: 'https://via.placeholder.com/300', companyId: 'c-1' },
    { id: 'h-3', name: 'Seminar Hall', capacity: 100, amenities: ['Podium', 'Mic'], photoUrl: 'https://via.placeholder.com/300', companyId: 'c-2' },
    { id: 'h-4', name: 'KGISL Convention Center', capacity: 1000, amenities: ['Stage', 'Lighting', 'AC'], photoUrl: 'https://via.placeholder.com/300', companyId: 'c-3' },
    { id: 'h-5', name: 'Rathinam Grand Hall', capacity: 800, amenities: ['Projector', 'Sound System', 'AC', 'Stage', 'Lighting'], photoUrl: 'https://via.placeholder.com/300', companyId: 'c-1' },
    { id: 'h-6', name: 'Auditorium', capacity: 600, amenities: ['Projector', 'Sound System', 'AC', 'Podium'], photoUrl: 'https://via.placeholder.com/300', companyId: 'c-1' },
    { id: 'h-7', name: 'Amphitheater', capacity: 300, amenities: ['Sound System', 'Stage', 'Outdoor Setup'], photoUrl: 'https://via.placeholder.com/300', companyId: 'c-2' },
];

const MOCK_BOOKINGS_DATA = (halls: Hall[]): Booking[] => Array.from({ length: 25 }, (_, i) => {
    // Generate some past and future bookings
    const isPast = i % 2 === 0;
    const dateOffset = isPast
        ? -Math.random() * 1000 * 3600 * 24 * 10 // within the last 10 days
        : Math.random() * 1000 * 3600 * 24 * 10; // within the next 10 days
    const startTime = new Date(Date.now() + dateOffset);
    startTime.setHours(9 + (i % 8), 0, 0, 0); // Bookings between 9 AM and 5 PM
    const endTime = new Date(startTime.getTime() + (1 + (i % 3)) * 3600 * 1000); // 1-3 hour duration

    const hallForBooking = halls[i % halls.length];
    const user = MOCK_USERS[i % MOCK_USERS.length];

    return {
        id: `b-${i + 1}`,
        hallId: hallForBooking.id,
        purpose: `Event ${i + 1}: ${['Annual Meet', 'Workshop', 'Seminar', 'Conference'][i % 4]}`,
        startTime,
        endTime,
        bookedBy: user.name,
        bookedByEmail: user.email,
        department: `Department ${i % 3 + 1}`,
        contactMobile: `98765123${i.toString().padStart(2, '0')}`,
        status: isPast
            ? BookingStatus.Finished
            : [BookingStatus.Pending, BookingStatus.Confirmed, BookingStatus.Cancelled][i % 3],
        companyId: hallForBooking.companyId,
        selectedAmenities: hallForBooking.amenities.slice(0, i % (hallForBooking.amenities.length + 1)),
    };
});

const MOCK_STUDENTS_DATA = (companies: Company[]): TokenStudent[] => Array.from({ length: 50 }, (_, i) => ({
    id: `student-${i + 1}`,
    name: `Student ${i + 1}`,
    rollNo: `21CS${String(1001 + i)}`,
    email: `student${i + 1}@rathinam.edu`,
    department: ['Computer Science', 'Information Technology', 'Electronics', 'Mechanical', 'Civil', 'Electrical'][i % 6],
    year: ['1st Year', '2nd Year', '3rd Year', '4th Year'][i % 4],
    course: 'B.Tech',
    claimedTokens: [],
    createdAt: new Date(Date.now() - Math.random() * 1000 * 3600 * 24 * 30).toISOString(), // within the last 30 days
    password: `student${i + 1}123`,
    companyId: companies[i % companies.length].id,
}));

const MOCK_HELPDESK_TICKETS = (): HelpdeskTicket[] => Array.from({ length: 25 }, (_, i) => {
    const submitter = MOCK_USERS[i % MOCK_USERS.length];
    const companyForTicket = MOCK_COMPANIES_DATA.find(c => c.id === submitter.accessibleCompanyIds[0]) || MOCK_COMPANIES_DATA[0];
    const assignee = MOCK_USERS.find(u => u.id === `user-${(i % 2) + 1}`); // Admin or Security
    const status = Object.values(TicketStatus)[i % Object.values(TicketStatus).length];
    const priority = Object.values(TicketPriority)[i % Object.values(TicketPriority).length];
    const createdAt = new Date(Date.now() - (i * 1000 * 60 * 60 * 24));

    const getSlaDueAt = (created: Date, prio: TicketPriority): Date | undefined => {
        const savedPolicies = localStorage.getItem('slaPolicies');
        const policies: SlaPolicy[] = savedPolicies ? JSON.parse(savedPolicies) : [
            { priority: TicketPriority.High, tatHours: 4 },
            { priority: TicketPriority.Medium, tatHours: 12 },
            { priority: TicketPriority.Low, tatHours: 24 },
        ];
        const policy = policies.find(p => p.priority === prio);
        return policy ? new Date(created.getTime() + policy.tatHours * 60 * 60 * 1000) : undefined;
    };

    const slaDueAt = getSlaDueAt(createdAt, priority);

    return {
        id: `hd-${i + 1}`,
        ticketNumber: `T${1001 + i}`,
        title: `Issue with ${['Printer', 'Network', 'Software', 'Hardware', 'AC'][i % 5]} in ${['Block A', 'Block B', 'Cafeteria'][i % 3]}`,
        description: `This is a more detailed description for ticket number T${1001 + i}. The issue requires immediate attention from the concerned department. The quick brown fox jumps over the lazy dog. A full paragraph of text to simulate a real ticket description and test wrapping and layout.`,
        status: status,
        priority: priority,
        category: ['IT Support', 'Maintenance', 'Admin'][i % 3],
        submitterId: submitter.id,
        submitterName: submitter.name,
        submitterEmail: submitter.email,
        submitterMobile: submitter.mobileNumber,
        submitterCompany: companyForTicket.name,
        assigneeId: status !== TicketStatus.Open ? assignee?.id : undefined,
        createdAt: createdAt,
        updatedAt: new Date(Date.now() - (i * 1000 * 60 * 60 * 12)),
        companyId: companyForTicket.id,
        comments: i % 2 === 0 ? [
            { id: `c-${i}-1`, authorId: submitter.id, authorName: submitter.name, timestamp: new Date(), text: 'Any update on this?' },
            ...(status !== TicketStatus.Open && assignee ? [{ id: `c-${i}-2`, authorId: assignee.id, authorName: assignee.name, timestamp: new Date(), text: 'We are looking into it.' }] : [])
        ] : [],
        rootCauseAnalysis: status === TicketStatus.Solved || status === TicketStatus.Closed ? 'The root cause was a faulty cable which has now been replaced.' : undefined,
        slaDueAt: slaDueAt,
    };
});


export function useMockData() {
    // Base data that doesn't depend on selection
    const [organizations, setOrganizations] = useState<Organization[]>(MOCK_ORGANIZATIONS_DATA);
    const [companies, setCompanies] = useState<Company[]>(MOCK_COMPANIES_DATA);
    const [allRoles, setRoles] = useState<Role[]>(MOCK_ROLES);
    const [allUsers, setUsers] = useState<User[]>(MOCK_USERS);
    const [allVisitorPasses, setVisitorPasses] = useState<PassWithDetails[]>(() => {
        const visitors = MOCK_VISITORS_DATA(MOCK_COMPANIES_DATA);
        const passes = visitors.map((visitor, i) => ({
            pass: {
                id: `p-${i + 1}`,
                passNumber: i < 5 ? `V${1000 + i}` : `V${String(Math.floor(Math.random() * 9000) + 1000)}`,
                validUntil: new Date(visitor.checkInTime.getTime() + 8 * 3600 * 1000),
                status: visitor.checkOutTime ? 'checked-out' as const : 'active' as const,
                checkInTime: visitor.checkInTime,
                checkOutTime: visitor.checkOutTime,
            },
            visitor: visitor,
            vehicle: i % 4 === 0 ? {
                id: `veh-${i + 1}`,
                licensePlate: `TN 37 CZ ${i.toString().padStart(4, '0')}`,
                type: 'Car',
                visitorId: visitor.id,
            } : undefined,
            companyId: visitor.companyId,
        }));
        
        // Add a test pass with known ID for QR testing
        passes.unshift({
            pass: {
                id: 'test-pass-1',
                passNumber: 'TEST123',
                validUntil: new Date(Date.now() + 24 * 3600 * 1000),
                status: 'active',
                checkInTime: new Date(),
                checkOutTime: undefined,
            },
            visitor: {
                id: 'test-visitor-1',
                name: 'Test Visitor',
                contact: 'test@example.com',
                mobileNumber: '9999999999',
                company: 'Test Company',
                purpose: VisitorPurpose.Meeting,
                whomToMeet: 'Test Employee',
                department: 'Test Department',
                checkInTime: new Date(),
                companyId: 'c-1',
            },
            vehicle: undefined,
            companyId: 'c-1',
        });
        
        return passes;
    });
    const [allEmployeePasses, setEmployeePasses] = useState<UnifiedEmployeePass[]>(() => {
        const employees = MOCK_EMPLOYEES_DATA(MOCK_COMPANIES_DATA);
        return employees.map((employee, i) => ({
            id: `ep-${i + 1}`,
            passNumber: `E${String(1000 + i)}`,
            employee: employee,
            vehicle: {
                id: `veh-e-${i+1}`,
                licensePlate: employee.vehicleLicensePlate || `TN 37 BZ ${i.toString().padStart(4, '0')}`,
                type: employee.vehicleType || 'Motorbike',
                employeeId: employee.id,
            },
            type: 'permanent',
            status: 'active',
            startDate: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000), // 1 year ago
            expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year from now
            companyId: employee.companyId,
        }));
    });

    const [allPassRequests, setPassRequests] = useState<PassRequest[]>(MOCK_PASS_REQUESTS_DATA(MOCK_COMPANIES_DATA));
    const [allHalls, setHalls] = useState<Hall[]>(MOCK_HALLS);
    const [allBookings, setBookings] = useState<Booking[]>(MOCK_BOOKINGS_DATA(MOCK_HALLS));
    const [allWorkflows, setWorkflows] = useState<Workflow[]>([]);
    const [allHelpdeskTickets, setHelpdeskTickets] = useState<HelpdeskTicket[]>(MOCK_HELPDESK_TICKETS);
    const [allStudents, setStudents] = useState<TokenStudent[]>(MOCK_STUDENTS_DATA(MOCK_COMPANIES_DATA));
    const [loggedInUser, setLoggedInUser] = useState<User | null>(null);
    const [selection, setSelection] = useState<{ type: 'company' | 'organization', id: string } | null>(null);

    // Set initial selection when user logs in
    useEffect(() => {
        if (loggedInUser && !selection) {
            const firstCompanyId = loggedInUser.accessibleCompanyIds[0];
            if (firstCompanyId) {
                setSelection({ type: 'company', id: firstCompanyId });
            }
        }
        if (!loggedInUser) {
            setSelection(null);
        }
    }, [loggedInUser, selection]);
    
    // Derived current user with role based on active company
    const currentUser = useMemo<UserWithRole | null>(() => {
        if (!loggedInUser || !selection) return null;

        let activeCompanyId: string | undefined;
        if (selection.type === 'company') {
            activeCompanyId = selection.id;
        } else {
            // When an org is selected, what's the context? Let's use the first accessible company within that org.
            const orgCompanies = companies.filter(c => c.organizationId === selection.id).map(c => c.id);
            activeCompanyId = loggedInUser.accessibleCompanyIds.find(id => orgCompanies.includes(id));
        }
        
        if (!activeCompanyId) return null; // User may not have access to any company in the selected org
        
        const roleIds = loggedInUser.companyRoles[activeCompanyId] || [];
        // Super admin fallback
        if (roleIds.length === 0 && (Object.values(loggedInUser.companyRoles) as string[][]).flat().includes('role-superadmin')) {
            roleIds.push('role-superadmin');
        }

        const userRoles = allRoles.filter(r => roleIds.includes(r.id));
        if (userRoles.length === 0) return null;

        // Merge roles to create a single contextual role with combined permissions
        const mergedRole: Role = {
            id: userRoles.map(r => r.id).join(','),
            name: userRoles.map(r => r.name).join(' / '),
            companyId: activeCompanyId,
            isSuperAdmin: userRoles.some(r => r.isSuperAdmin),
            permissions: userRoles.reduce((acc, role) => {
                if(role.permissions){
                    Object.entries(role.permissions).forEach(([module, perms]) => {
                        const existingPerms = acc[module as Module] || [];
                        if (perms) {
                            acc[module as Module] = Array.from(new Set([...existingPerms, ...(perms as Permission[])]));
                        }
                    });
                }
                return acc;
            }, {} as { [key in Module]?: Permission[] })
        };

        // FIX: Add a type assertion to fix the type incompatibility between `User & { role: Role }` and `UserWithRole`.
        return {
            ...loggedInUser,
            role: mergedRole,
        } as UserWithRole;
    }, [loggedInUser, selection, allRoles, companies]);
    
    const activeCompanyIds = useMemo(() => {
        if (!selection) return [];
        if (selection.type === 'company') return [selection.id];
        return companies.filter(c => c.organizationId === selection.id).map(c => c.id);
    }, [selection, companies]);

    // This is the companyId used for creating new items
    const activeCompanyIdForCreation = useMemo(() => {
        if (!selection) return null;
        if (selection.type === 'company') return selection.id;
        // If an org is selected, maybe default to the first company in that org? Or make user choose.
        // For now, let's use the first company.
        return companies.find(c => c.organizationId === selection.id)?.id || null;
    }, [selection, companies]);


    // Filtered data based on selection
    const visitors = useMemo(() => allVisitorPasses.filter(p => activeCompanyIds.includes(p.companyId)).map(p => p.visitor), [allVisitorPasses, activeCompanyIds]);
    const employees = useMemo(() => allEmployeePasses.filter(p => activeCompanyIds.includes(p.companyId)).map(p => p.employee), [allEmployeePasses, activeCompanyIds]);
    const passRequests = useMemo(() => allPassRequests.filter(p => activeCompanyIds.includes(p.companyId)), [allPassRequests, activeCompanyIds]);
    const halls = useMemo(() => allHalls.filter(h => activeCompanyIds.includes(h.companyId)), [allHalls, activeCompanyIds]);
    const bookings = useMemo(() => allBookings.filter(b => activeCompanyIds.includes(b.companyId)), [allBookings, activeCompanyIds]);
    const workflows = useMemo(() => allWorkflows.filter(w => activeCompanyIds.includes(w.companyId)), [allWorkflows, activeCompanyIds]);
    const helpdeskTickets = useMemo(() => allHelpdeskTickets.filter(t => activeCompanyIds.includes(t.companyId)), [allHelpdeskTickets, activeCompanyIds]);
    const students = useMemo(() => allStudents.filter(s => activeCompanyIds.includes(s.companyId)), [allStudents, activeCompanyIds]);

    const activePasses = useMemo(() => allVisitorPasses.filter(p => p.pass.status === 'active' && activeCompanyIds.includes(p.companyId)), [allVisitorPasses, activeCompanyIds]);
    
    // Filter users and roles for the current selection context
    const users = useMemo(() => {
        return allUsers
            .filter(u => u.accessibleCompanyIds.some(id => activeCompanyIds.includes(id)))
            .map(u => {
                const companyIdForRole = activeCompanyIdForCreation!;
                const roleIds = u.companyRoles[companyIdForRole] || [];
                
                const isSuperAdminInAnyCompany = (Object.values(u.companyRoles) as string[][]).flat().includes('role-superadmin');
                if (isSuperAdminInAnyCompany && !roleIds.includes('role-superadmin')) {
                    roleIds.push('role-superadmin');
                }
                
                const userRoles = allRoles.filter(r => roleIds.includes(r.id));

                if (userRoles.length === 0) {
                    return {
                        ...u,
                        role: { id: 'none', name: 'No Role', permissions: {}, companyId: companyIdForRole }
                    } as UserWithRole;
                }
                
                const mergedRole: Role = {
                    id: userRoles.map(r => r.id).join(','),
                    name: userRoles.map(r => r.name).join(' / '),
                    companyId: companyIdForRole,
                    isSuperAdmin: userRoles.some(r => r.isSuperAdmin),
                    permissions: userRoles.reduce((acc, role) => {
                         if(role.permissions){
                            Object.entries(role.permissions).forEach(([module, perms]) => {
                                const existingPerms = acc[module as Module] || [];
                                 if (perms) {
                                    acc[module as Module] = Array.from(new Set([...existingPerms, ...(perms as Permission[])]));
                                 }
                            });
                        }
                        return acc;
                    }, {} as { [key in Module]?: Permission[] })
                };

                return {
                    ...u,
                    role: mergedRole
                } as UserWithRole;
            });
    }, [allUsers, activeCompanyIds, allRoles, activeCompanyIdForCreation]);
    
     const roles = useMemo(() => {
        return allRoles.filter(r => activeCompanyIds.includes(r.companyId) || r.isSuperAdmin);
    }, [allRoles, activeCompanyIds]);


    const stats: AppStats = useMemo(() => ({
        visitorsToday: visitors.filter(v => new Date(v.checkInTime).toDateString() === new Date().toDateString()).length,
        activePasses: activePasses.length,
        vehiclesOnSite: allVisitorPasses.filter(p => p.vehicle && p.pass.status === 'active' && activeCompanyIds.includes(p.companyId)).length + allEmployeePasses.filter(p => p.vehicle && p.status === 'active' && activeCompanyIds.includes(p.companyId)).length,
        pendingRequests: passRequests.filter(r => r.status === PassRequestStatus.Pending).length,
        openTickets: helpdeskTickets.filter(t => t.status === TicketStatus.Open || t.status === TicketStatus.InProcess).length,
    }), [visitors, activePasses, allVisitorPasses, allEmployeePasses, passRequests, helpdeskTickets, activeCompanyIds]);

    const visitorTrends: VisitorTrendData = useMemo(() => {
        const trends: { [key: string]: number } = {};
        const today = new Date();
        for (let i = 6; i >= 0; i--) {
            const d = new Date(today);
            d.setDate(d.getDate() - i);
            const dateString = d.toLocaleDateString('en-US', { weekday: 'short' });
            trends[dateString] = 0;
        }
        visitors.forEach(v => {
            const dateString = new Date(v.checkInTime).toLocaleDateString('en-US', { weekday: 'short' });
            if (trends[dateString] !== undefined) {
                trends[dateString]++;
            }
        });
        return Object.entries(trends).map(([date, count]) => ({ date, count }));
    }, [visitors]);

    const topVisitor: TopVisitor | null = useMemo(() => {
        if (visitors.length === 0) return null;
        const counts = visitors.reduce((acc, v) => {
            acc[v.mobileNumber] = (acc[v.mobileNumber] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        const topVisitorMobile = Object.keys(counts).reduce((a, b) => counts[a] > counts[b] ? a : b);
        const topVisitorData = visitors.find(v => v.mobileNumber === topVisitorMobile);
        if (!topVisitorData) return null;

        return {
            name: topVisitorData.name,
            company: topVisitorData.company,
            photoUrl: topVisitorData.photoUrl || '',
            visitCount: counts[topVisitorMobile],
        };
    }, [visitors]);

    return {
        stats,
        visitorTrends,
        topVisitor,
        visitors: visitors,
        setVisitors: (newVisitors: Visitor[]) => {
            const visitorIds = new Set(newVisitors.map(v => v.id));
            setVisitorPasses(prev => prev.map(p => newVisitors.find(v => v.id === p.visitor.id) ? { ...p, visitor: newVisitors.find(v => v.id === p.visitor.id)! } : p)
                                         .filter(p => visitorIds.has(p.visitor.id)));
        },
        allVisitors: allVisitorPasses.map(p => p.visitor),
        activePasses,
        employees: employees,
        setEmployees: (newEmployees: Employee[]) => {
            const employeeIds = new Set(newEmployees.map(e => e.id));
            setEmployeePasses(prev => prev.map(p => newEmployees.find(e => e.id === p.employee.id) ? { ...p, employee: newEmployees.find(e => e.id === p.employee.id)! } : p)
                                           .filter(p => employeeIds.has(p.employee.id)));
        },
        allEmployees: allEmployeePasses.map(p => p.employee),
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
        visitorPasses: allVisitorPasses,
        setVisitorPasses,
        allVisitorPasses,
        employeePasses: allEmployeePasses,
        setEmployeePasses,
        allEmployeePasses,
        workflows,
        setWorkflows,
        helpdeskTickets,
        setHelpdeskTickets,
        allHelpdeskTickets,
        selection,
        setSelection,
        activeCompanyId: activeCompanyIdForCreation,
        companies,
        setCompanies,
        organizations,
        setOrganizations,
        loggedInUser,
        setLoggedInUser,
        students,
        setStudents,
        allStudents,
    };
}