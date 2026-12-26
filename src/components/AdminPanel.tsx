import { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshCw, X } from 'lucide-react';
import { ORDER_STATUSES, PACKAGES, formatBdt } from '../config';
import { getSupabaseClient } from '../lib/supabase';
import type { OrderRecord, OrderStatus, SiteEvent } from '../types';

interface AdminPanelProps {
  open: boolean;
  onClose: () => void;
}

function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function AdminPanel({ open, onClose }: AdminPanelProps) {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [events, setEvents] = useState<SiteEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (!supabase) return;

    setLoading(true);
    setErrorMsg(null);

    try {
      const [ordersRes, eventsRes] = await Promise.all([
        supabase
          .from('orders')
          .select(
            'id, created_at, name, discord_username, email, package_id, package_name, total_bdt, advance_bdt, bkash_trx_id, message, status, session_id',
          )
          .order('created_at', { ascending: false })
          .limit(200),
        supabase
          .from('site_events')
          .select('id, created_at, event_name, session_id, package_id, page_path, metadata')
          .order('created_at', { ascending: false })
          .limit(200),
      ]);

      if (ordersRes.error) throw new Error(ordersRes.error.message);
      if (eventsRes.error) throw new Error(eventsRes.error.message);

      setOrders((ordersRes.data ?? []) as OrderRecord[]);
      setEvents((eventsRes.data ?? []) as SiteEvent[]);
    } catch {
      setErrorMsg('ডেটা লোড করা যায়নি। আপনার অ্যাডমিন পারমিশন ও Supabase টেবিল কনফিগারেশন চেক করুন।');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    void loadData();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, loadData, onClose]);

  const handleStatusChange = async (orderId: string, nextStatus: OrderStatus) => {
    const supabase = getSupabaseClient();
    if (!supabase) return;

    const valid = ORDER_STATUSES.some((s) => s.value === nextStatus);
    if (!valid) return;

    const prevOrders = orders;
    setUpdatingId(orderId);
    setSaveNotice(null);
    setErrorMsg(null);

    setOrders((curr) =>
      curr.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o)),
    );

    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: nextStatus })
        .eq('id', orderId);

      if (error) {
        throw new Error(error.message);
      }
      setSaveNotice(`Order status updated to "${nextStatus}".`);
    } catch {
      setOrders(prevOrders);
      setErrorMsg('স্ট্যাটাস আপডেট করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।');
    } finally {
      setUpdatingId(null);
    }
  };

  const summary = useMemo(() => {
    const pendingCount = orders.filter((o) => o.status === 'pending').length;
    const confirmedRevenue = orders
      .filter((o) => o.status === 'confirmed' || o.status === 'in_progress' || o.status === 'done')
      .reduce((sum, o) => sum + Number(o.total_bdt || 0), 0);
    const uniqueSessions = new Set(events.map((ev) => ev.session_id).filter(Boolean)).size;
    return {
      totalOrders: orders.length,
      pendingCount,
      confirmedRevenue,
      uniqueSessions,
    };
  }, [orders, events]);

  const packageInterest = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const pkg of PACKAGES) {
      counts[pkg.id] = 0;
    }
    for (const ev of events) {
      if (
        (ev.event_name === 'package_click' || ev.event_name === 'order_start') &&
        ev.package_id
      ) {
        counts[ev.package_id] = (counts[ev.package_id] ?? 0) + 1;
      }
    }
    const maxCount = Math.max(1, ...Object.values(counts));
    return PACKAGES.map((pkg) => ({
      id: pkg.id,
      name: pkg.name,
      count: counts[pkg.id] ?? 0,
      pct: Math.round(((counts[pkg.id] ?? 0) / maxCount) * 100),
    }));
  }, [events]);

  const filteredOrders = useMemo(() => {
    if (statusFilter === 'all') return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  if (!open) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-6 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-panel-title"
      onClick={onClose}
    >
      <div
        className="velora-surface-elevated flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl animate-velora-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] px-5 py-4 sm:px-6">
          <div>
            <h2 id="admin-panel-title" className="font-display text-xl font-semibold text-white">
              Admin Panel
            </h2>
            <p className="text-xs text-zinc-400">
              Orders, package interest &amp; recent visitor activity
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void loadData()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3 py-2 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/[0.08] cursor-pointer disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close admin panel"
              className="rounded-lg p-2 text-zinc-400 transition-colors hover:bg-white/5 hover:text-white cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-6 space-y-8">
          {errorMsg && (
            <p
              role="alert"
              className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
            >
              {errorMsg}
            </p>
          )}
          {saveNotice && (
            <p className="rounded-lg border border-teal-500/25 bg-teal-500/10 px-4 py-2.5 text-xs text-teal-200">
              {saveNotice}
            </p>
          )}

          {/* Summary cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-white/[0.08] bg-[#0d0d14] p-5">
              <p className="text-xs text-zinc-400">Total orders</p>
              <p className="mt-2 font-display text-3xl font-semibold text-white tabular-nums">
                {summary.totalOrders}
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#0d0d14] p-5">
              <p className="text-xs text-zinc-400">Pending orders</p>
              <p className="mt-2 font-display text-3xl font-semibold text-amber-300 tabular-nums">
                {summary.pendingCount}
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#0d0d14] p-5">
              <p className="text-xs text-zinc-400">Active / completed value</p>
              <p className="mt-2 font-display text-3xl font-semibold text-teal-300 tabular-nums">
                {formatBdt(summary.confirmedRevenue)}
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#0d0d14] p-5">
              <p className="text-xs text-zinc-400">Unique visitor sessions</p>
              <p className="mt-2 font-display text-3xl font-semibold text-violet-300 tabular-nums">
                {summary.uniqueSessions}
              </p>
            </div>
          </div>

          {/* Package interest counts */}
          <div className="rounded-xl border border-white/[0.08] bg-[#0d0d14] p-5">
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-display text-base font-semibold text-white">
                Package Interest
              </h3>
              <span className="text-xs text-zinc-400">Clicks &amp; order starts</span>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {packageInterest.map((item) => (
                <div key={item.id} className="space-y-2">
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <span className="font-medium text-zinc-200 truncate">{item.name}</span>
                    <span className="font-mono text-violet-300 tabular-nums">{item.count}</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-violet-500 to-teal-400 transition-all duration-300"
                      style={{ width: `${item.count === 0 ? 0 : Math.max(8, item.pct)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Orders table */}
          <div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="font-display text-lg font-semibold text-white">Orders</h3>
              <div className="flex flex-wrap items-center gap-1 rounded-lg border border-white/[0.08] bg-[#0d0d14] p-1">
                <button
                  type="button"
                  onClick={() => setStatusFilter('all')}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap cursor-pointer ${
                    statusFilter === 'all'
                      ? 'bg-violet-500/20 text-white'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  All
                </button>
                {ORDER_STATUSES.map((s) => (
                  <button
                    key={s.value}
                    type="button"
                    onClick={() => setStatusFilter(s.value)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap cursor-pointer ${
                      statusFilter === s.value
                        ? 'bg-violet-500/20 text-white'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 overflow-x-auto rounded-xl border border-white/[0.08] bg-[#0d0d14]">
              {loading && orders.length === 0 ? (
                <p className="p-6 text-sm text-zinc-400">Loading orders...</p>
              ) : filteredOrders.length === 0 ? (
                <p className="p-6 text-sm text-zinc-400">No orders match this filter yet.</p>
              ) : (
                <table className="w-full min-w-[780px] text-left text-sm">
                  <thead className="border-b border-white/[0.08] text-xs font-medium text-zinc-400">
                    <tr>
                      <th className="px-4 py-3">Client</th>
                      <th className="px-4 py-3">Package</th>
                      <th className="px-4 py-3">Total / Advance</th>
                      <th className="px-4 py-3">bKash TrxID</th>
                      <th className="px-4 py-3">Notes</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {filteredOrders.map((order) => {
                      const statusMeta =
                        ORDER_STATUSES.find((s) => s.value === order.status) ??
                        ORDER_STATUSES[0];
                      return (
                        <tr key={order.id} className="align-top hover:bg-white/[0.02]">
                          <td className="px-4 py-3">
                            <p className="font-medium text-white">{order.name}</p>
                            <p className="font-mono text-xs text-violet-300">
                              {order.discord_username}
                            </p>
                            {order.email && (
                              <p className="text-xs text-zinc-500">{order.email}</p>
                            )}
                            <p className="mt-0.5 text-[11px] text-zinc-500 tabular-nums">
                              {formatDateTime(order.created_at)}
                            </p>
                          </td>
                          <td className="px-4 py-3 text-zinc-200">{order.package_name}</td>
                          <td className="px-4 py-3 font-mono text-xs tabular-nums">
                            <p className="text-white">{formatBdt(order.total_bdt)}</p>
                            <p className="text-zinc-400">
                              Adv: {formatBdt(order.advance_bdt)}
                            </p>
                          </td>
                          <td className="px-4 py-3 font-mono text-xs text-zinc-200">
                            {order.bkash_trx_id}
                          </td>
                          <td className="max-w-[220px] px-4 py-3 text-xs text-zinc-400">
                            <p className="line-clamp-3">{order.message || '—'}</p>
                          </td>
                          <td className="px-4 py-3">
                            <select
                              aria-label={`Order status for ${order.name}`}
                              value={order.status}
                              disabled={updatingId === order.id}
                              onChange={(e) =>
                                void handleStatusChange(
                                  order.id,
                                  e.target.value as OrderStatus,
                                )
                              }
                              className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium focus:outline-none cursor-pointer disabled:opacity-60 ${statusMeta.toneClass}`}
                            >
                              {ORDER_STATUSES.map((s) => (
                                <option
                                  key={s.value}
                                  value={s.value}
                                  className="bg-[#0d0d14] text-zinc-100"
                                >
                                  {s.label}
                                </option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* Recent visitors from site_events */}
          <div>
            <h3 className="font-display text-lg font-semibold text-white">
              Recent Visitors &amp; Activity
            </h3>
            <div className="mt-4 overflow-x-auto rounded-xl border border-white/[0.08] bg-[#0d0d14]">
              {loading && events.length === 0 ? (
                <p className="p-6 text-sm text-zinc-400">Loading activity...</p>
              ) : events.length === 0 ? (
                <p className="p-6 text-sm text-zinc-400">No tracking events recorded yet.</p>
              ) : (
                <table className="w-full min-w-[560px] text-left text-xs">
                  <thead className="border-b border-white/[0.08] font-medium text-zinc-400">
                    <tr>
                      <th className="px-4 py-3">Event</th>
                      <th className="px-4 py-3">Package</th>
                      <th className="px-4 py-3">Session ID</th>
                      <th className="px-4 py-3">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {events.slice(0, 40).map((ev) => (
                      <tr key={ev.id} className="hover:bg-white/[0.02]">
                        <td className="px-4 py-2.5 font-mono text-zinc-100">{ev.event_name}</td>
                        <td className="px-4 py-2.5 text-zinc-400">{ev.package_id || '—'}</td>
                        <td className="px-4 py-2.5 font-mono text-zinc-500">
                          {ev.session_id.slice(0, 12)}
                        </td>
                        <td className="px-4 py-2.5 text-zinc-400 tabular-nums">
                          {formatDateTime(ev.created_at)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
