import { useState, useRef } from 'react';
import { BarChart3, TrendingUp, FileText, Users } from 'lucide-react';
import { Dashboard } from './components/Dashboard';
import { DailyIncomeComponent } from './components/DailyIncome';
import { BillsComponent } from './components/Bills';
import { AccountsReceivableComponent } from './components/AccountsReceivable';

type Tab = 'dashboard' | 'income' | 'bills' | 'receivable';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const dashboardRef = useRef<{ refresh: () => void }>(null);

  const handleUpdate = () => {
    window.location.reload();
  };

  const tabs = [
    { id: 'dashboard' as Tab, label: 'Resumen', icon: BarChart3 },
    { id: 'income' as Tab, label: 'Ingresos', icon: TrendingUp },
    { id: 'bills' as Tab, label: 'Facturas', icon: FileText },
    { id: 'receivable' as Tab, label: 'Por Cobrar', icon: Users },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="bg-white shadow-md border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                <BarChart3 className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Mi Negocio</h1>
                <p className="text-sm text-gray-600">Sistema de Gestion Financiera</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-md p-2 mb-6">
          <div className="flex gap-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${
                    activeTab === tab.id
                      ? 'bg-blue-500 text-white shadow-md'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="animate-fadeIn">
          {activeTab === 'dashboard' && <Dashboard />}
          {activeTab === 'income' && <DailyIncomeComponent onUpdate={handleUpdate} />}
          {activeTab === 'bills' && <BillsComponent onUpdate={handleUpdate} />}
          {activeTab === 'receivable' && <AccountsReceivableComponent onUpdate={handleUpdate} />}
        </div>
      </div>
    </div>
  );
}

export default App;
