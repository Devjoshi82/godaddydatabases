export type BillingFrequency = 'annual' | 'monthly' | 'one-time';

export interface UserRow {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  role: 'CUSTOMER' | 'ADMIN';
  phone: string;
  company: string;
  address: string;
  is_preview_authorized?: number;
  created_at: string;
}

export interface ServiceRow {
  id: number;
  slug: string;
  name: string;
  category: string;
  short_desc: string;
  overview: string;
  what_it_does: string;
  billing_frequency: BillingFrequency;
  included_items_json: string;
  excluded_items_json: string;
  faqs_json: string;
  related_slugs_json: string;
  is_active: number;
  sort_order: number;
  created_at: string;
}

export interface ServicePackageRow {
  id: number;
  service_id: number;
  tier_name: string;
  price_inr: number;
  original_price_inr?: number | null;
  sale_price_inr?: number | null;
  billing_frequency: BillingFrequency;
  features_json: string;
  is_active: number;
  sort_order: number;
}

export interface ServiceWithPackages extends ServiceRow {
  included_items: string[];
  excluded_items: string[];
  faqs: { q: string; a: string }[];
  related_slugs: string[];
  packages: (ServicePackageRow & { features: string[] })[];
}

export interface MonthlyPlanRow {
  id: number;
  slug: string;
  name: string;
  price_inr: number;
  original_price_inr?: number | null;
  sale_price_inr?: number | null;
  description: string;
  features_json: string;
  is_active: number;
  sort_order: number;
}

export interface PromotionalCampaignRow {
  id: number;
  name: string;
  headline: string;
  description: string;
  cta_text: string;
  cta_href: string;
  badge_text: string;
  start_date: string;
  expiry_date: string;
  discount_percent: number;
  eligible_scope: string;
  is_active: number;
  created_at: string;
}

export interface MonthlyPlan extends MonthlyPlanRow {
  features: string[];
}

export interface PromoCodeRow {
  id: number;
  code: string;
  discount_percent: number;
  description: string;
  is_active: number;
  created_at: string;
}

export interface CartItemExpanded {
  id: number;
  item_type: 'service' | 'monthly_plan';
  service_id: number | null;
  package_id: number | null;
  monthly_plan_id: number | null;
  service_slug: string | null;
  name: string;
  package_name: string;
  price_inr: number;
  original_price_inr?: number | null;
  billing_frequency: BillingFrequency;
  quantity: number;
  available_packages?: {
    id: number;
    tier_name: string;
    price_inr: number;
    original_price_inr?: number | null;
    billing_frequency: BillingFrequency;
  }[];
}

export interface ProjectDetails {
  project_id?: number | null;
  project_name: string;
  website_url: string;
  project_type: string;
  project_status: string;
  project_description: string;
  service_requirements: Record<string, string>;
}

export interface OrderRow {
  id: number;
  order_number: string;
  user_id: number;
  status: 'PENDING_PAYMENT' | 'COMPLETED' | 'CANCELLED';
  subtotal_inr: number;
  discount_inr: number;
  tax_inr: number;
  tax_rate_percent: number;
  total_inr: number;
  promo_code: string | null;
  payment_method: string;
  project_details_json?: string | null;
  created_at: string;
}

export interface OrderItemRow {
  id: number;
  order_id: number;
  item_type: string;
  item_name: string;
  package_name: string;
  service_slug: string | null;
  unit_price_inr: number;
  billing_frequency: BillingFrequency;
  quantity: number;
}

export interface DemoTransactionRow {
  id: number;
  tx_ref: string;
  order_id: number;
  user_id: number;
  payment_method: string;
  payment_details_masked: string;
  amount_inr: number;
  status: 'PROCESSING' | 'SUCCESS';
  started_at: string;
  completed_at: string | null;
  is_demo: number;
}

export interface ApplicationRow {
  id: number;
  user_id: number;
  order_id: number;
  project_id?: number | null;
  app_name: string;
  website_url: string | null;
  project_type?: string;
  project_status?: string;
  project_description?: string;
  service_requirements_json?: string;
  purchase_date: string;
  selected_packages_json: string;
  domain_status: string;
  hosting_status: string;
  database_status: string;
  ssl_status: string;
  app_status: string;
  next_payment_date: string | null;
  created_at: string;
}

export interface PurchasedServiceRow {
  id: number;
  user_id: number;
  order_id: number;
  service_name: string;
  package_name: string;
  purchase_date: string;
  amount_inr: number;
  billing_frequency: BillingFrequency;
  status: string;
  renewal_amount_inr: number;
  next_payment_date: string | null;
}

export interface InvoiceRow {
  id: number;
  invoice_number: string;
  order_id: number;
  user_id: number;
  customer_name: string;
  customer_email: string;
  customer_company: string;
  customer_address: string;
  purchase_date: string;
  items_json: string;
  subtotal_inr: number;
  discount_inr: number;
  tax_inr: number;
  total_inr: number;
  tx_ref: string;
  watermark_text: string;
  created_at: string;
}

export interface RenewalRecordRow {
  id: number;
  user_id: number;
  purchased_service_id: number;
  service_name: string;
  package_name: string;
  billing_frequency: BillingFrequency;
  renewal_amount_inr: number;
  activation_date: string;
  next_payment_date: string | null;
  status: string;
}

export interface SupportTicketRow {
  id: number;
  user_id: number;
  subject: string;
  category: string;
  message: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  admin_reply: string | null;
  created_at: string;
  updated_at: string;
}
