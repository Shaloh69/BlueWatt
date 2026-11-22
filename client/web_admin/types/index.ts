import { SVGProps } from "react";

export type IconSvgProps = SVGProps<SVGSVGElement> & { size?: number };

// ── Auth ─────────────────────────────────────────────────────────────────────
export interface User {
  id: number;
  full_name: string;
  email: string;
  role: "admin" | "tenant";
  profile_image_url?: string;
  created_at: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

// ── Tenant (admin view) ───────────────────────────────────────────────────────
export interface Tenant {
  id: number;
  email: string;
  full_name: string;
  role: string;
  is_active: boolean;
  profile_image_url?: string;
  created_at: string;
  last_login_at?: string;
  // pad join
  pad_id?: number;
  pad_name?: string;
  rate_per_kwh?: number;
  // device join
  device_db_id?: number;
  device_serial?: string;
  device_name?: string;
  device_location?: string;
}

// ── Device ───────────────────────────────────────────────────────────────────
export interface Device {
  id: number;
  device_id: string;
  device_name: string;
  location?: string;
  description?: string;
  owner_id: number;
  is_active: boolean;
  relay_status: "on" | "off" | "tripped" | "unknown";
  last_seen_at?: string;
  firmware_version?: string;
  image_url?: string;
  created_at: string;
  updated_at: string;
}

// ── Power Reading ─────────────────────────────────────────────────────────────
export interface PowerReading {
  id: number;
  device_id: number;
  timestamp: string;
  voltage_rms: number;
  current_rms: number;
  power_real: number;
  power_apparent: number;
  power_factor: number;
  energy_kwh?: number;
  frequency?: number;
}

// ── Anomaly Event ─────────────────────────────────────────────────────────────
export interface AnomalyEvent {
  id: number;
  device_id: number;
  anomaly_type: string;
  severity: "low" | "medium" | "high" | "critical";
  current_value?: number;
  voltage_value?: number;
  power_value?: number;
  relay_tripped: boolean | number;
  is_resolved: boolean | number;
  timestamp: string;
  resolved_at?: string;
  notes?: string;
}

// ── Pad ───────────────────────────────────────────────────────────────────────
export interface Pad {
  id: number;
  name: string;
  description?: string;
  device_id?: number;
  tenant_id?: number;
  owner_id: number;
  rate_per_kwh: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  tenant_name?: string;
  tenant_email?: string;
  device_serial?: string;
  relay_status?: string;
  last_seen_at?: string;
}

// ── Stay ──────────────────────────────────────────────────────────────────────
export interface Stay {
  id: number;
  pad_id: number;
  tenant_id: number;
  check_in_at: string;
  check_out_at?: string;
  billing_cycle: "daily" | "monthly";
  flat_rate_per_cycle: number;
  rate_per_kwh: number;
  status: "active" | "ended";
  notes?: string;
  created_by: number;
  created_at: string;
  updated_at: string;
  // joins
  pad_name?: string;
  tenant_name?: string;
  tenant_email?: string;
  created_by_name?: string;
}

// ── Billing ───────────────────────────────────────────────────────────────────
export interface BillingPeriod {
  id: number;
  pad_id: number;
  stay_id?: number;
  tenant_id?: number;
  period_start: string;
  period_end: string;
  energy_kwh: number;
  rate_per_kwh: number;
  amount_due: number;
  flat_amount: number;
  cycle_number?: number;
  status: "unpaid" | "pending" | "paid" | "overdue" | "waived";
  due_date: string;
  paid_at?: string;
  created_at: string;
  pad_name?: string;
  tenant_name?: string;
}

// ── Payment ───────────────────────────────────────────────────────────────────
export type PaymentStatus = "pending" | "pending_verification" | "paid" | "failed" | "refunded";

export interface Payment {
  id: number;
  billing_period_id: number;
  tenant_id: number;
  amount: number;
  payment_method: string;
  status: PaymentStatus;
  reference_number?: string;
  receipt_url?: string;
  rejection_reason?: string;
  verified_by?: number;
  verified_at?: string;
  created_at: string;
  updated_at: string;
  tenant_name?: string;
  pad_name?: string;
  period_start?: string;
  period_end?: string;
}

export interface PaymentQrCode {
  id: number;
  label: string;
  image_url: string;
  is_active: boolean;
  uploaded_by: number;
  created_at: string;
  uploader_name?: string;
}

// ── Relay Command ─────────────────────────────────────────────────────────────
export interface RelayCommand {
  id: number;
  device_id: number;
  command: "on" | "off" | "reset";
  issued_by: number;
  status: "pending" | "acked" | "failed";
  issued_at: string;
  acked_at?: string;
  issuer_name?: string;
}

// ── Aggregates ────────────────────────────────────────────────────────────────
export interface HourlyAggregate {
  date: string;
  hour: number;
  avg_voltage: number;
  avg_current: number;
  avg_power_real: number;
  total_energy_kwh: number;
}

export interface DailyAggregate {
  date: string;
  avg_voltage: number;
  avg_current: number;
  avg_power_real: number;
  total_energy_kwh: number;
  anomaly_count: number;
}

export interface MonthlyAggregate {
  year_month: string;
  avg_voltage: number;
  avg_current: number;
  avg_power_real: number;
  total_energy_kwh: number;
  anomaly_count: number;
}

export interface PadSummaryRow {
  id: number;
  name: string;
  rate_per_kwh: number;
  tenant_name?: string;
  device_id_int?: number;
  device_serial?: string;
  relay_status?: string;
  last_seen_at?: string | null;
  energy_kwh: number;
  estimated_amount: number;
  anomaly_count: number;
  bill_status?: string;
  billed_amount?: number;
}

// ── Billing Schedule ──────────────────────────────────────────────────────────
export interface BillingSchedule {
  id: number;
  pad_id: number;
  bill_type: "electricity" | "rent";
  frequency: "daily" | "weekly" | "monthly";
  due_date_offset_days: number;
  flat_amount: number | null;
  next_period_start: string;
  status: "active" | "stopped";
  created_at: string;
  pad_name?: string;
  tenant_name?: string;
}

// ── SSE ───────────────────────────────────────────────────────────────────────
export type SseEventType =
  | "anomaly"
  | "power_reading"
  | "relay_state"
  | "relay_command_issued"
  | "payment_submitted"
  | "payment_received"
  | "payment_rejected";
