export type UserRole =
  | "super_admin"
  | "admin"
  | "account_manager"
  | "support"
  | "staff"
  | "partner";

export interface StaffInviteRecord {
  id: string;
  code: string;
  role: UserRole;
  expires_at: string;
  used_at?: string | null;
  used_by?: string | null;
  created_by?: string | null;
  created_at: string;
}

export type InquiryType =
  | "investor"
  | "founder"
  | "enterprise_client"
  | "training"
  | "general";

export type InquiryStatus = "new" | "reviewing" | "contacted" | "archived";

export type AttachmentStatus = "pending" | "verified" | "deleted";

export type SubscriberType = "investor" | "founder" | "enterprise" | "general";

export interface ApiErrorBody {
  code: string;
  message: string;
  fields?: Record<string, string>;
  request_id?: string;
}

export interface ApiEnvelope<T> {
  data?: T;
  error?: ApiErrorBody;
}

export interface AuthUser {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface TokenPair {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  user: AuthUser;
}

export interface Attachment {
  id: string;
  inquiry_id?: string;
  s3_key: string;
  filename: string;
  content_type: string;
  size_bytes: number;
  status: AttachmentStatus;
  created_at: string;
}

export interface Inquiry {
  id: string;
  inquiry_type: InquiryType;
  full_name: string;
  email: string;
  company?: string;
  role_title?: string;
  budget_tier?: string;
  message: string;
  status: InquiryStatus;
  assigned_to?: string | null;
  idempotency_key?: string;
  metadata?: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface InquiryWithAttachments extends Inquiry {
  attachments: Attachment[];
}

export interface CreateInquiryRequest {
  inquiry_type: InquiryType;
  full_name: string;
  email: string;
  company?: string;
  role_title?: string;
  budget_tier?: string;
  message: string;
  attachment_ids?: string[];
  idempotency_key?: string;
  metadata?: Record<string, unknown>;
}

export interface PresignUploadRequest {
  filename: string;
  content_type: string;
  size_bytes: number;
}

export interface PresignUploadResult {
  attachment_id: string;
  upload_url: string;
  s3_key: string;
  expires_at: string;
}

export interface ServiceRecord {
  id: string;
  slug: string;
  title: string;
  summary: string;
  deliverables: string[];
  is_published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface ProjectRecord {
  id: string;
  slug: string;
  title: string;
  client_name?: string;
  industry?: string;
  summary: string;
  challenge?: string;
  solution?: string;
  outcomes: string[];
  cover_s3_key?: string;
  is_featured: boolean;
  is_published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface TeamMemberRecord {
  id: string;
  full_name: string;
  role_title: string;
  bio?: string;
  avatar_s3_key?: string;
  linkedin_url?: string;
  is_published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface FaqRecord {
  id: string;
  category: string;
  question: string;
  answer: string;
  is_published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface SubscriberRecord {
  id: string;
  email: string;
  subscriber_type: SubscriberType;
  status: "active" | "unsubscribed";
  created_at: string;
  updated_at: string;
}

export interface AuditLogRecord {
  id: string;
  actor_id?: string | null;
  actor_name?: string;
  actor_email?: string;
  actor_role?: string;
  action: string;
  resource_type: string;
  resource_id: string;
  ip_address?: string;
  user_agent?: string;
  changes?: Record<string, unknown>;
  created_at: string;
}

export interface EmailBrandingSetting {
  company_name?: string;
  company_legal_name?: string;
  compliance_note?: string;
  support_email?: string;
}

export interface SecurityPolicySetting {
  idle_timeout_minutes?: number;
  audit_retention_days?: number;
  strict_contact_verification?: boolean;
  enforce_staff_invites?: boolean;
}

export interface HeroSetting {
  headline?: string;
  subheadline?: string;
  cta_primary?: string;
  cta_secondary?: string;
}

export interface CompanySetting {
  name?: string;
  email?: string;
  tagline?: string;
  locations?: string[];
}

export interface SiteSettingsMap {
  hero?: HeroSetting;
  company?: CompanySetting;
  [key: string]: unknown;
}

export interface PublicBootstrapData {
  settings: SiteSettingsMap;
  services: ServiceRecord[];
  projects: ProjectRecord[];
  team: TeamMemberRecord[];
  faqs: FaqRecord[];
}

export type OnboardingStatus = "pending" | "reviewing" | "active" | "completed";

export interface OnboardingInviteRecord {
  id: string;
  token: string;
  company_name?: string;
  contact_email?: string;
  preset_scope: string[];
  notes?: string;
  expires_at: string;
  used_at?: string | null;
  created_by?: string | null;
  created_at: string;
}

export interface ClientOnboardingRecord {
  id: string;
  invite_token?: string;
  company_name: string;
  industry?: string;
  website?: string;
  contact_name: string;
  contact_email: string;
  contact_phone?: string;
  location?: string;
  project_scope: string[];
  goals?: string;
  timeline?: string;
  budget_tier?: string;
  marketing_opt_in: boolean;
  status: OnboardingStatus;
  created_at: string;
  updated_at: string;
}

export interface EmailCampaignRecord {
  id: string;
  subject: string;
  audience_segment: string;
  headline: string;
  body_html: string;
  cta_label?: string;
  cta_url?: string;
  recipient_count: number;
  status: "draft" | "sent" | "failed";
  sent_by?: string | null;
  sent_at: string;
  created_at: string;
}

export type FinancialStatus = "paid" | "pending" | "overdue";

export interface FinancialRecord {
  id: string;
  invoice_number: string;
  client_name: string;
  description: string;
  currency: "NGN" | "USD" | "GBP" | "EUR";
  amount_cents: number;
  status: FinancialStatus;
  due_date: string;
  paid_at?: string | null;
  created_at: string;
  updated_at: string;
}

export type PlatformStatus = "healthy" | "degraded" | "down" | "maintenance";

export interface ManagedPlatform {
  id: string;
  client_name: string;
  project_id?: string | null;
  base_url: string;
  health_path: string;
  probe_interval_sec: number;
  alert_emails?: string[];
  status: PlatformStatus;
  last_checked_at?: string | null;
  last_uptime_pct: number;
  ssl_expires_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreatePlatformResult {
  platform: ManagedPlatform;
  portal_token: string;
}

export interface SubscriptionPlan {
  id: string;
  slug: string;
  name: string;
  currency: string;
  amount_cents: number;
  billing_interval: string;
  features: string[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type SubscriptionStatus =
  | "active"
  | "past_due"
  | "grace_period"
  | "paused"
  | "canceled"
  | "trialing";

export interface ClientSubscription {
  id: string;
  client_name: string;
  client_email: string;
  plan_id?: string | null;
  platform_id?: string | null;
  gateway: string;
  external_subscription_id?: string;
  status: SubscriptionStatus;
  dunning_step: number;
  dunning_next_at?: string | null;
  enabled_features: string[];
  current_period_start: string;
  current_period_end: string;
  created_at: string;
  updated_at: string;
}

export type IncidentSeverity = "P1" | "P2" | "P3";
export type IncidentStatus = "open" | "investigating" | "resolved";

export interface IncidentTicket {
  id: string;
  ticket_number: string;
  platform_id: string;
  severity: IncidentSeverity;
  status: IncidentStatus;
  title: string;
  reason: string;
  detected_at: string;
  resolved_at?: string | null;
  client_notified_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface EngineeringWorkLog {
  id: string;
  platform_id: string;
  incident_id?: string | null;
  source: string;
  category: string;
  title: string;
  impact_summary: string;
  hours_spent: number;
  performed_by?: string;
  is_client_visible: boolean;
  created_at: string;
}

export interface ClientReportSummary {
  period_label: string;
  availability_pct: number;
  service_status_label: string;
  database_storage_mb: number;
  media_storage_mb: number;
  data_consumed_gb: number;
  customer_requests_served: number;
  daily_backups_completed: number;
  emails_delivered: number;
  incidents_resolved: number;
  engineering_care_hours: number;
  key_improvements: string[];
}

export interface ClientReport {
  id: string;
  client_name: string;
  client_email: string;
  platform_id: string;
  period_start: string;
  period_end: string;
  summary: ClientReportSummary;
  pdf_s3_key?: string;
  sent_at?: string | null;
  created_at: string;
}

export interface ClientPortalStatus {
  client_name: string;
  platform_url: string;
  status: PlatformStatus;
  status_summary: string;
  availability_30_day_pct: number;
  summary_30_day: ClientReportSummary;
  active_subscription?: ClientSubscription | null;
  recent_incidents: IncidentTicket[];
  recent_care_updates: EngineeringWorkLog[];
  recent_reports: ClientReport[];
}
