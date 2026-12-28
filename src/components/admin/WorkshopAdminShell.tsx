import { useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Boxes,
  CloudUpload,
  FolderKanban,
  Layers,
  LayoutDashboard,
  LogIn,
  LogOut,
  Receipt,
  RefreshCcw,
  Tag,
  Users,
  Wallet,
} from 'lucide-react';
import { useAtelier } from '../../context/AtelierContext';
import { DashboardOverviewModule } from './DashboardOverviewModule';
import { CustomersVaultModule } from './CustomersVaultModule';
import { OrdersKanbanModule } from './OrdersKanbanModule';
import { KarigarPayrollModule } from './KarigarPayrollModule';
import { InventoryModule } from './InventoryModule';
import { RatesEngineModule } from './RatesEngineModule';
import { ExpensesModule } from './ExpensesModule';
import { CategoriesTemplatesModule } from './CategoriesTemplatesModule';
import { FinancialReportsModule } from './FinancialReportsModule';

type AdminTab =
  | 'overview'
  | 'customers'
  | 'orders'
  | 'karigar'
  | 'inventory'
  | 'rates'
  | 'expenses'
  | 'categories'
  | 'reports';

const NAV_ITEMS: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'customers', label: 'Customers & Sizing', icon: Users },
  { id: 'orders', label: 'Orders Kanban', icon: FolderKanban },
  { id: 'karigar', label: 'Karigar Payroll', icon: Wallet },
  { id: 'inventory', label: 'Inventory Stock', icon: Boxes },
  { id: 'rates', label: 'Rates Engine', icon: Tag },
  { id: 'expenses', label: 'Expenses', icon: Receipt },
  { id: 'categories', label: 'Categories', icon: Layers },
  { id: 'reports', label: 'Reports & Broadcast', icon: BarChart3 },
];

interface WorkshopAdminShellProps {
  onBackToStorefront: () => void;
}

export function WorkshopAdminShell({ onBackToStorefront }: WorkshopAdminShellProps) {
  const {
    user,
    isAdmin,
    cloudSyncStatus,
    signInAdmin,
    signOutAdmin,
    syncWorkspaceToCloud,
    resetDemoData,
  } = useAtelier();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [syncMessage, setSyncMessage] = useState('');

  const activeTitle = NAV_ITEMS.find((n) => n.id === activeTab)?.label || 'Overview';

  const handleSync = async () => {
    setSyncMessage('');
    try {
      const msg = await syncWorkspaceToCloud();
      setSyncMessage(msg);
    } catch (err) {
      setSyncMessage(err instanceof Error ? err.message : 'Cloud sync failed.');
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF0F1] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-[260px] shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-[#DAC0C2] flex flex-col">
        <div className="p-5 border-b border-[#DAC0C2] flex items-center justify-between lg:block">
          <div>
            <div className="font-headline text-[19px] text-[#4E051A] tracking-tight">
              SAIFI TAILORS
            </div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#7D571B] mt-0.5">
              Workshop Operations
            </div>
          </div>
          <button
            type="button"
            onClick={onBackToStorefront}
            className="lg:hidden inline-flex items-center gap-1 text-[12px] font-bold text-[#4E051A]"
          >
            <ArrowLeft className="w-4 h-4" /> Storefront
          </button>
        </div>

        <nav
          aria-label="Workshop operations navigation"
          className="p-3 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible flex-1"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-[10px] text-[13px] font-bold text-left whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#4E051A] text-white'
                    : 'text-[#544244] hover:bg-[#FFF0F1] hover:text-[#4E051A]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="hidden lg:flex flex-col gap-2 p-4 border-t border-[#DAC0C2]">
          <button
            type="button"
            onClick={onBackToStorefront}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-[#4E051A] text-[#4E051A] py-2 text-[12px] font-bold hover:bg-[#FFF0F1] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Storefront
          </button>
          <button
            type="button"
            onClick={resetDemoData}
            className="inline-flex items-center justify-center gap-1.5 text-[11px] font-bold text-[#877274] hover:text-[#4E051A] py-1 cursor-pointer"
          >
            <RefreshCcw className="w-3 h-3" /> Reset Seed Data
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="px-6 py-4 bg-white border-b border-[#DAC0C2] flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#7D571B]">
              Workshop Admin · {activeTitle}
            </div>
            <h1 className="font-headline text-[22px] text-[#22191A]">
              {activeTitle}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {user && isAdmin ? (
              <>
                <button
                  type="button"
                  onClick={() => void handleSync()}
                  disabled={cloudSyncStatus === 'syncing'}
                  className="inline-flex items-center gap-2 rounded-full bg-[#004425] text-white px-4 py-2 text-[12px] font-bold hover:bg-[#002C16] cursor-pointer"
                >
                  <CloudUpload className="w-4 h-4" />
                  {cloudSyncStatus === 'syncing' ? 'Syncing...' : 'Sync to Firestore'}
                </button>
                <button
                  type="button"
                  onClick={() => void signOutAdmin()}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#DAC0C2] px-3.5 py-2 text-[12px] font-bold text-[#544244] hover:bg-[#FFF0F1] cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" /> Sign Out
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => void signInAdmin()}
                className="inline-flex items-center gap-2 rounded-full border border-[#4E051A] bg-white text-[#4E051A] px-4 py-2 text-[12px] font-bold hover:bg-[#FFF0F1] cursor-pointer"
              >
                <LogIn className="w-4 h-4" /> Admin Google Sign-In
              </button>
            )}
          </div>
        </header>

        {syncMessage && (
          <div className="mx-6 mt-4 rounded-[10px] border border-[#DAC0C2] bg-white px-4 py-2.5 text-[13px] text-[#4E051A] font-bold">
            {syncMessage}
          </div>
        )}

        <main className="p-5 md:p-6 flex-1 min-w-0">
          {activeTab === 'overview' && (
            <DashboardOverviewModule onNavigateTab={(tab) => setActiveTab(tab as AdminTab)} />
          )}
          {activeTab === 'customers' && <CustomersVaultModule />}
          {activeTab === 'orders' && <OrdersKanbanModule />}
          {activeTab === 'karigar' && <KarigarPayrollModule />}
          {activeTab === 'inventory' && <InventoryModule />}
          {activeTab === 'rates' && <RatesEngineModule />}
          {activeTab === 'expenses' && <ExpensesModule />}
          {activeTab === 'categories' && <CategoriesTemplatesModule />}
          {activeTab === 'reports' && <FinancialReportsModule />}
        </main>
      </div>
    </div>
  );
}
