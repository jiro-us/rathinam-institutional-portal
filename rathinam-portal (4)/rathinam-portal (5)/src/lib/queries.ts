import { query } from './db';
import type { Visitor, Employee, User, Organization, Company, Hall, Booking, HelpdeskTicket } from '../types';

// Organizations
export const getOrganizations = async () => {
  const result = await query('SELECT * FROM organizations ORDER BY name');
  return result.rows;
};

export const createOrganization = async (org: Omit<Organization, 'id'>) => {
  const result = await query(
    'INSERT INTO organizations (name, gst_number, address) VALUES ($1, $2, $3) RETURNING *',
    [org.name, org.gstNumber, org.address]
  );
  return result.rows[0];
};

// Companies
export const getCompanies = async () => {
  const result = await query('SELECT * FROM companies ORDER BY name');
  return result.rows;
};

export const createCompany = async (company: Omit<Company, 'id'>) => {
  const result = await query(
    'INSERT INTO companies (name, organization_id, gst_number, address) VALUES ($1, $2, $3, $4) RETURNING *',
    [company.name, company.organizationId, company.gstNumber, company.address]
  );
  return result.rows[0];
};

// Visitors
export const getVisitors = async (companyId?: string) => {
  const sql = companyId 
    ? 'SELECT * FROM visitors WHERE company_id = $1 ORDER BY check_in_time DESC'
    : 'SELECT * FROM visitors ORDER BY check_in_time DESC';
  const params = companyId ? [companyId] : [];
  const result = await query(sql, params);
  return result.rows;
};

export const createVisitor = async (visitor: Omit<Visitor, 'id'>) => {
  const result = await query(
    `INSERT INTO visitors (name, contact, mobile_number, company, purpose, whom_to_meet, 
     department, check_in_time, photo_url, company_id) 
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *`,
    [visitor.name, visitor.contact, visitor.mobileNumber, visitor.company, 
     visitor.purpose, visitor.whomToMeet, visitor.department, visitor.checkInTime, 
     visitor.photoUrl, visitor.companyId]
  );
  return result.rows[0];
};

// Employees
export const getEmployees = async (companyId?: string) => {
  const sql = companyId 
    ? 'SELECT * FROM employees WHERE company_id = $1 ORDER BY name'
    : 'SELECT * FROM employees ORDER BY name';
  const params = companyId ? [companyId] : [];
  const result = await query(sql, params);
  return result.rows;
};

export const createEmployee = async (employee: Omit<Employee, 'id'>) => {
  const result = await query(
    `INSERT INTO employees (name, department, mobile_number, photo_url, licence_number, 
     vehicle_license_plate, vehicle_type, company_id) 
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
    [employee.name, employee.department, employee.mobileNumber, employee.photoUrl,
     employee.licenseNumber, employee.vehicleLicensePlate, employee.vehicleType, employee.companyId]
  );
  return result.rows[0];
};

// Users
export const getUsers = async () => {
  const result = await query('SELECT * FROM users ORDER BY name');
  return result.rows;
};

export const createUser = async (user: Omit<User, 'id'>) => {
  const result = await query(
    `INSERT INTO users (name, email, photo_url, mobile_number, department, 
     accessible_company_ids, company_roles) 
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
    [user.name, user.email, user.photoUrl, user.mobileNumber, user.department,
     user.accessibleCompanyIds, JSON.stringify(user.companyRoles)]
  );
  return result.rows[0];
};

// Halls
export const getHalls = async (companyId?: string) => {
  const sql = companyId 
    ? 'SELECT * FROM halls WHERE company_id = $1 ORDER BY name'
    : 'SELECT * FROM halls ORDER BY name';
  const params = companyId ? [companyId] : [];
  const result = await query(sql, params);
  return result.rows;
};

// Bookings
export const getBookings = async (companyId?: string) => {
  const sql = companyId 
    ? 'SELECT * FROM bookings WHERE company_id = $1 ORDER BY start_time DESC'
    : 'SELECT * FROM bookings ORDER BY start_time DESC';
  const params = companyId ? [companyId] : [];
  const result = await query(sql, params);
  return result.rows;
};

// Helpdesk Tickets
export const getHelpdeskTickets = async (companyId?: string) => {
  const sql = companyId 
    ? 'SELECT * FROM helpdesk_tickets WHERE company_id = $1 ORDER BY created_at DESC'
    : 'SELECT * FROM helpdesk_tickets ORDER BY created_at DESC';
  const params = companyId ? [companyId] : [];
  const result = await query(sql, params);
  return result.rows;
};
