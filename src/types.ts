export type PackageId =
  | 'discord-setup'
  | 'minecraft-setup'
  | 'full-launch-bundle'
  | 'monthly-care';

export interface PackageItem {
  id: PackageId;
  name: string;
  taglineBn: string;
  priceBdt: number;
  advanceBdt: number;
  billingSuffix: string;
  delivery: string;
  highlighted?: boolean;
  highlightLabel?: string;
  features: string[];
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'in_progress'
  | 'done'
  | 'cancelled';

export interface OrderRecord {
  id: string;
  created_at: string;
  name: string;
  discord_username: string;
  email: string | null;
  package_id: PackageId | string;
  package_name: string;
  total_bdt: number;
  advance_bdt: number;
  bkash_trx_id: string;
  message: string | null;
  status: OrderStatus;
  session_id: string | null;
}

export type TrackingEventName =
  | 'page_view'
  | 'package_click'
  | 'package_view'
  | 'order_start'
  | 'login';

export interface SiteEvent {
  id: string;
  created_at: string;
  event_name: TrackingEventName | string;
  session_id: string;
  package_id: string | null;
  page_path: string | null;
  metadata: Record<string, unknown> | null;
}

export interface OrderFormPayload {
  name: string;
  discord_username: string;
  email: string;
  package_id: PackageId;
  bkash_trx_id: string;
  message: string;
}
