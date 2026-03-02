import type { ReactNode } from 'react';

// Core views
type CoreViews = 'dashboard' | 'login' | 'access_denied' | 'public_request';

// Visitor management views
type VisitorViews = 'visitors' | 'employees' | 'scan' | 'register' | 'add_employee';

// Pass and gate management views
type PassViews = 'gate_pass' | 'generate_qr' | 'vehicle_qr';

// Hall booking views
type HallViews = 'halls' | 'all_halls' | 'bookings' | 'new_booking';

// System management views
type SystemViews = 'users' | 'settings' | 'reports' | 'organization_management' | 'sso_settings';

// Workflow views
type WorkflowViews = 'workflow_management' | 'workflow_builder';

// Helpdesk views
type HelpdeskViews = 'helpdesk' | 'helpdesk_ticket' | 'helpdesk_settings';

// Flight booking views
type FlightViews = 'flight_booking' | 'flight_booking_management' | 'flight_analytics' | 'flight_tickets' | 'flight_reminders' | 'new_flight_booking';

// Food token views
type FoodTokenViews = 'food_token' | 'token_generator' | 'token_scanner' | 'token_reports' | 'food_token_settings';

// Student views
type StudentViews = 'students';

export type View = CoreViews | VisitorViews | PassViews | HallViews | SystemViews | WorkflowViews | HelpdeskViews | FlightViews | FoodTokenViews | StudentViews;

 
export enum Module {
    Dashboard = 'dashboard',
    Visitors = 'visitors',
    Employees = 'employees',
    Passes = 'passes',
    HallBooking = 'hall_booking',
    Users = 'users',
    Settings = 'settings',
    Reports = 'reports',
    OrganizationManagement = 'organization_management',
    SsoSettings = 'sso_settings',
    WorkflowManagement = 'workflow_management',
    Helpdesk = 'helpdesk',
    FlightBooking = 'flight_booking',
    FoodToken = 'food_token',
}

export type Permission = 'create' | 'read' | 'update' | 'delete' | 'approve';

export interface Organization {
    id: string;
    name: string;
    gstNumber: string;
    address: string;
}

export interface Company {
    id: string;
    name: string;
    organizationId: string;
    gstNumber: string;
    address: string;
}

export interface Role {
    id: string;
    name: string;
    permissions: {
        [key in Module]?: Permission[];
    };
    companyId: string; // 'all' for super admin
    isSuperAdmin?: boolean;
}

export interface User {
    id: string;
    name: string;
    email: string;
    photoUrl?: string;
    accessibleCompanyIds: string[];
    companyRoles: { [companyId: string]: string[] }; // Maps companyId to roleId[]
    mobileNumber: string;
    department: string;
}

// A derived type that includes the user's role for the currently active company
export interface UserWithRole extends Omit<User, 'companyRoles'> {
    role: Role;
    // We keep the original companyRoles for user editing purposes
    companyRoles: { [companyId: string]: string[] };
}


export enum VisitorPurpose {
    Meeting = 'Meeting',
    Interview = 'Interview',
    Delivery = 'Delivery',
    Personal = 'Personal',
    Official = 'Official',
    Other = 'Other',
}

export interface Visitor {
  id: string;
  name: string;
  contact: string;
  mobileNumber: string;
  company: string;
  purpose: VisitorPurpose;
  whomToMeet: string;
  department: string;
  checkInTime: Date;
  checkOutTime?: Date;
  photoUrl?: string;
  isStarred?: boolean;
  companyId: string;
}

export interface Pass {
  id: string;
  passNumber: string;
  validUntil: Date;
  status: 'Active' | 'Expired' | 'Checked-Out';
  checkInTime?: Date;
  checkOutTime?: Date;
}

export interface Vehicle {
  id: string;
  licensePlate: string;
  type: string;
  visitorId?: string;
  employeeId?: string;
  vehiclePhotoUrl?: string;
}

export interface PassWithDetails {
  pass: Pass;
  visitor: Visitor;
  vehicle?: Vehicle;
  companyId: string;
}

export interface AppStats {
  visitorsToday: number;
  activePasses: number;
  vehiclesOnSite: number;
  pendingRequests: number;
  openTickets: number;
}

export type VisitorTrendData = { date: string; count: number }[];

export interface TopVisitor {
    name: string;
    company: string;
    photoUrl: string;
    visitCount: number;
}

export interface Employee {
    id: string;
    name: string;
    department: string;
    mobileNumber: string;
    photoUrl?: string;
    licenseNumber?: string;
    vehicleLicensePlate?: string;
    vehicleType?: string;
    companyId: string;
}

export interface ScannablePassDetails {
    type: 'visitor' | 'employee';
    pass: Pass | UnifiedEmployeePass;
    principal: Visitor | Employee;
    vehicle?: Vehicle;
    companyId: string;
}

export enum PassRequestStatus {
    Pending = 'Pending',
    Approved = 'Approved',
    Rejected = 'Rejected',
}

export interface PassRequest {
    id: string;
    visitorName: string;
    visitorContact: string;
    visitorMobileNumber: string;
    visitorCompany: string;
    purpose: VisitorPurpose;
    visitDate: Date;
    requesterName: string;
    requesterContact: string; // Could be department or contact number
    status: PassRequestStatus;
    visitorPhotoUrl?: string;
    vehicleLicensePlate?: string;
    vehicleType?: string;
    vehiclePhotoUrl?: string;
    companyId: string;
}

export interface EmployeePass {
    id: string;
    employeeId: string;
    passNumber: string;
    type: 'Temporary' | 'Permanent';
    validUntil: Date;
    status: 'Active' | 'Expired' | 'Checked-out';
    checkInTime?: Date;
    checkOutTime?: Date;
}

export interface EmployeePassWithDetails {
    pass: EmployeePass;
    employee: Employee;
    vehicle?: Vehicle;
    companyId: string;
}

// For reports
export interface UnifiedEmployeePass {
    id: string;
    passNumber: string;
    employee: Employee;
    vehicle?: Vehicle;
    type: 'temporary' | 'permanent';
    status: 'active' | 'expired' | 'checked-out';
    startDate: Date;
    expiryDate: Date;
    companyId: string;
}

export interface Hall {
    id: string;
    name: string;
    capacity: number;
    amenities: string[];
    photoUrl?: string;
    companyId: string;
}

export enum BookingStatus {
    Completed = 'Completed',
    Confirmed = 'Confirmed',
    Cancelled = 'Cancelled',
    
}

export interface Booking {
    id: string;
    hallId: string;
    purpose: string;
    startTime: Date;
    endTime: Date;
    bookedBy: string; // User's name
    bookedByEmail: string;
    department: string;
    contactMobile: string;
    status: BookingStatus;
    companyId: string;
    selectedAmenities: string[];
}

export interface BookingWithDetails {
    booking: Booking;
    hall: Hall;
}

// Workflow Automation Types
export enum WorkflowTriggerType {
    NewHallBooking = 'new_hall_booking',
    NewPassRequest = 'new_pass_request',
}

export enum WorkflowActionType {
    AutoApprove = 'auto_approve',
    AutoReject = 'auto_reject',
    // Future actions
    // SendNotification = 'send_notification',
}

export enum WorkflowConditionOperator {
    Equals = 'equals',
    NotEquals = 'not_equals',
    Contains = 'contains',
}

export interface WorkflowCondition {
    field: string;
    operator: WorkflowConditionOperator;
    value: string;
}

export enum WorkflowStepType {
    Condition = 'condition',
    Action = 'action',
}

export interface ActionStep {
    id: string;
    type: WorkflowStepType.Action;
    actionType: WorkflowActionType;
}

export interface ConditionStep {
    id: string;
    type: WorkflowStepType.Condition;
    conditions: WorkflowCondition[]; // The IF part
    yesSteps: WorkflowStep[]; // Steps for the YES branch
    noSteps: WorkflowStep[]; // Steps for the NO branch
}

export type WorkflowStep = ActionStep | ConditionStep;

export interface Workflow {
    id: string;
    name: string;
    trigger: WorkflowTriggerType;
    steps: WorkflowStep[];
    companyId: string;
    isEnabled: boolean;
}

// Helpdesk Types
export enum TicketStatus {
    Open = 'open',
    InProcess = 'in_process',
    WaitingForApproval = 'waiting_for_approval',
    WaitingForClientApproval = 'waiting_for_client_approval',
    Hold = 'hold',
    Solved = 'solved',
    Closed = 'closed',
}

export enum TicketPriority {
    Low = 'low',
    Medium = 'medium',
    High = 'high',
}

export interface TicketComment {
    id: string;
    authorId: string;
    authorName: string;
    timestamp: Date;
    text: string;
}

export enum QuotationStatus {
    Draft = 'draft',
    PendingManagerApproval = 'pending_manager_approval',
    PendingRequesterApproval = 'pending_requester_approval',
    Approved = 'approved',
    Rejected = 'rejected',
}

export interface QuotationMaterial {
    id: string;
    item: string;
    quantity: number;
    cost: number;
}

export interface TicketQuotation {
    scopeOfWork: string;
    materials: QuotationMaterial[];
    laborCost: number;
    status: QuotationStatus;
    managerApproverId?: string;
    requesterApprovedAt?: Date;
    rejectionReason?: string;
}

export interface HelpdeskTicket {
    id: string;
    ticketNumber: string;
    title: string;
    description: string;
    status: TicketStatus;
    priority: TicketPriority;
    category: string; // e.g., 'IT Support', 'Maintenance'
    submitterId: string;
    submitterName: string;
    submitterEmail?: string;
    submitterMobile?: string;
    submitterCompany?: string;
    assigneeId?: string;
    createdAt: Date;
    updatedAt: Date;
    companyId: string;
    comments: TicketComment[];
    rootCauseAnalysis?: string;
    quotation?: TicketQuotation;
    slaDueAt?: Date;
}

export interface SlaPolicy {
    priority: TicketPriority;
    tatHours: number;
}

export interface FlightBooking {
    id: string;
    bookingId: string;
    employeeId: string;
    passengerName: string;
    email: string;
    mobile: string;
    fromCity: string;
    toCity: string;
    departureDate: string;
    returnDate?: string;
    tripType: 'one-way' | 'round-trip';
    class: 'economy' | 'business' | 'first';
    airlinePreference: string;
    ticketPrice: number;
    idProofUrl?: string;
    remarks?: string;
    status: 'pending' | 'approved' | 'rejected' | 'ticket-issued';
    pnr?: string;
    createdAt: Date;
    updatedAt: Date;
    approvedBy?: string;
    rejectedReason?: string;
}

export interface FlightStats {
    totalActiveBookings: number;
    todayDepartures: number;
    todayArrivals: number;
    pendingClearance: number;
    totalAmount: number;
    totalPassengers: number;
}

export enum NotificationType {
    Booking = 'Booking',
    Payment = 'Payment',
    Flight = 'Flight',
    System = 'System',
    FoodToken = 'FoodToken',
}

export interface Notification {
    id: string;
    type: NotificationType;
    title: string;
    message: string;
    timestamp: string;
    read: boolean;
}

export enum PaymentStatus {
    Pending = 'Pending',
    Paid = 'Paid',
    Refunded = 'Refunded',
}

export enum PaymentMethod {
    Card = 'Card',
    BankTransfer = 'Bank Transfer',
    Cash = 'Cash',
    Wallet = 'Wallet',
}

export enum TravelClass {
    Economy = 'Economy',
    PremiumEconomy = 'Premium Economy',
    Business = 'Business',
    First = 'First',
}

export enum SeatPreference {
    Aisle = 'Aisle',
    Window = 'Window',
    Middle = 'Middle',
    NoPreference = 'No preference',
}

export enum TripType {
    OneWay = 'One Way',
    RoundTrip = 'Round Trip',
    MultiCity = 'Multi City',
}

export enum Gender {
    Male = 'Male',
    Female = 'Female',
    Other = 'Other',
}

// Food Token Types
export enum MealType {
    Breakfast = 'Breakfast',
    Lunch = 'Lunch',
    Dinner = 'Dinner',
}

export enum PaymentType {
    Paid = 'Paid',
    Free = 'Free',
}

export enum TokenRole {
    Admin = 'Admin',
    User = 'User',
    Student = 'Student',
    Scanner = 'Scanner',
}

export interface FoodToken {
    id: string;
    mealType: MealType;
    userCategory: string;
    paymentType: PaymentType;
    price?: number;
    reason?: string;
    issuedAt: string;
    issuedBy: string;
    expiresAt?: string;
    used?: boolean;
    usedAt?: string;
    usedBy?: string;
    status?: 'available' | 'claimed' | 'used' | 'expired';
    claimedBy?: string;
    claimedAt?: string;
    studentRollNo?: string;
    studentName?: string;
    scanCount?: number;
    companyId: string;
}

export interface TokenStudent {
    id: string;
    name: string;
    rollNo: string;
    email: string;
    department: string;
    year?: string;
    course?: string;
    claimedTokens: string[];
    createdAt: string;
    password: string;
    companyId: string;
}

export interface TokenSettings {
    tokenPrefix: string;
    allowedReasons: string[];
    mealPrices: { [key in MealType]: number };
    companyId: string;
}

export interface FoodTokenStats {
    totalTokensToday: number;
    tokensUsed: number;
    tokensAvailable: number;
    totalRevenue: number;
    activeStudents: number;
}