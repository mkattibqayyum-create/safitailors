import {
  AlertTriangle,
  Clock,
  ShoppingBag,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAtelier } from '../../context/AtelierContext';
import { MONTHLY_GROWTH_DATA } from '../../data/seedData';
import { formatPKR, getLowStockItems } from '../../utils/tailorMath';

interface DashboardOverviewModuleProps {
  onNavigateTab: (tab: string) => void;
}

export function DashboardOverviewModule({ onNavigateTab }: DashboardOverviewModuleProps) {
  const { customers, orders, inventory, activities, acceptOnlineOrder, rejectOnlineOrder } =
    useAtelier();

  const activeOrders = orders.filter(
    (o) => !['Delivered', 'Pending Approval'].includes(o.status)
  );
  const pendingApprovals = orders.filter((o) => o.status === 'Pending Approval');
  const readyForPickup = orders.filter((o) => o.status === 'Ready');
  const newMonthlyCustomers = customers.filter((c) => c.joinedDate.startsWith('2026-12')).length;
  const lowStock = getLowStockItems(inventory);

  return (
    <div className="flex flex-col gap-6">
      {/* Live Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-[16px] border border-[#DAC0C2] bg-white p-5">
          <div className="flex items-center justify-between text-[#544244] mb-2">
            <span className="text-[12px] font-bold uppercase tracking-wider">Total Customers</span>
            <Users className="w-4 h-4 text-[#4E051A]" />
          </div>
          <div className="font-headline text-[30px] text-[#22191A] tabular-nums">
            {customers.length}
          </div>
          <div className="text-[12px] text-[#544244] mt-1">
            {newMonthlyCustomers} new this month
          </div>
        </div>

        <div className="rounded-[16px] border border-[#DAC0C2] bg-white p-5">
          <div className="flex items-center justify-between text-[#544244] mb-2">
            <span className="text-[12px] font-bold uppercase tracking-wider">Active Orders</span>
            <ShoppingBag className="w-4 h-4 text-[#4E051A]" />
          </div>
          <div className="font-headline text-[30px] text-[#22191A] tabular-nums">
            {activeOrders.length}
          </div>
          <div className="text-[12px] text-[#544244] mt-1">
            {pendingApprovals.length} pending online intake
          </div>
        </div>

        <div className="rounded-[16px] border border-[#DAC0C2] bg-white p-5">
          <div className="flex items-center justify-between text-[#544244] mb-2">
            <span className="text-[12px] font-bold uppercase tracking-wider">Pending Deliveries</span>
            <Clock className="w-4 h-4 text-[#7D571B]" />
          </div>
          <div className="font-headline text-[30px] text-[#4E051A] tabular-nums">
            {readyForPickup.length}
          </div>
          <div className="text-[12px] text-[#544244] mt-1">
            Pressed &amp; ready for pickup
          </div>
        </div>

        <div className="rounded-[16px] border border-[#DAC0C2] bg-white p-5">
          <div className="flex items-center justify-between text-[#544244] mb-2">
            <span className="text-[12px] font-bold uppercase tracking-wider">Low-Stock Alerts</span>
            <AlertTriangle className="w-4 h-4 text-[#BA1A1A]" />
          </div>
          <div className="font-headline text-[30px] text-[#BA1A1A] tabular-nums">
            {lowStock.length}
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('inventory')}
            className="text-[12px] font-bold text-[#4E051A] hover:underline mt-1 cursor-pointer"
          >
            Review supply thresholds
          </button>
        </div>
      </div>

      {/* Storefront Pending Online Approvals */}
      {pendingApprovals.length > 0 && (
        <div className="rounded-[16px] border border-[#DAC0C2] bg-[#FFF0F1] p-5">
          <div className="flex items-center justify-between gap-4 mb-3">
            <div>
              <h2 className="font-headline text-[19px] text-[#4E051A]">
                Pending Online Storefront Orders ({pendingApprovals.length})
              </h2>
              <p className="text-[13px] text-[#544244]">
                Accept to move directly into the Received production queue.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('orders')}
              className="text-[12px] font-bold text-[#4E051A] hover:underline whitespace-nowrap cursor-pointer"
            >
              Open Kanban Board
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {pendingApprovals.map((ord) => (
              <div
                key={ord.id}
                className="rounded-[12px] border border-[#DAC0C2] bg-white p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="font-mono text-[12px] font-bold text-[#7D571B]">{ord.id}</div>
                  <div className="font-bold text-[14px] text-[#22191A] truncate">
                    {ord.customerName} — {ord.garmentType}
                  </div>
                  <div className="text-[12px] text-[#544244] font-mono tabular-nums">
                    {formatPKR(ord.totalCost)} · {ord.fabricOrigin}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => acceptOnlineOrder(ord.id)}
                    className="rounded-full bg-[#004425] text-white px-3.5 py-1.5 text-[12px] font-bold hover:bg-[#002C16] cursor-pointer"
                  >
                    Accept
                  </button>
                  <button
                    type="button"
                    onClick={() => rejectOnlineOrder(ord.id)}
                    className="rounded-full border border-[#BA1A1A] text-[#BA1A1A] px-3 py-1.5 text-[12px] font-bold hover:bg-[#FFDAD6] cursor-pointer"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Chart + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-[16px] border border-[#DAC0C2] bg-white p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-headline text-[19px] text-[#22191A]">
                Monthly Acquisition &amp; Orders
              </h2>
              <p className="text-[12px] text-[#544244]">
                Six-month bespoke client and suit volume trend
              </p>
            </div>
            <TrendingUp className="w-5 h-5 text-[#4E051A]" />
          </div>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MONTHLY_GROWTH_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F5E4E5" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#544244' }} />
                <YAxis tick={{ fontSize: 12, fill: '#544244' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid #DAC0C2',
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="orders"
                  name="Orders"
                  stroke="#4E051A"
                  fill="#FBEAEB"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="customers"
                  name="New Customers"
                  stroke="#B88B4A"
                  fill="#FDC981"
                  fillOpacity={0.25}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-[16px] border border-[#DAC0C2] bg-white p-5 flex flex-col">
          <h2 className="font-headline text-[19px] text-[#22191A] mb-3">
            Recent Activity Feed
          </h2>
          <ul className="flex flex-col divide-y divide-[#F5E4E5]">
            {activities.slice(0, 7).map((act) => (
              <li key={act.id} className="py-3 flex flex-col gap-0.5">
                <span className="text-[13px] text-[#22191A]">{act.text}</span>
                <span className="text-[11px] font-mono text-[#877274]">{act.timestamp}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
