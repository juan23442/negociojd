import { useEffect, useState } from 'react';
import { TrendingUp, TrendingDown, DollarSign, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { DailyIncome, Bill, AccountReceivable } from '../lib/types';

interface FinancialSummary {
  totalIncome: number;
  totalBillsPending: number;
  totalBillsPaid: number;
  totalReceivablePending: number;
  totalReceivablePaid: number;
  currentBalance: number;
}

export function Dashboard() {
  const [summary, setSummary] = useState<FinancialSummary>({
    totalIncome: 0,
    totalBillsPending: 0,
    totalBillsPaid: 0,
    totalReceivablePending: 0,
    totalReceivablePaid: 0,
    currentBalance: 0,
  });
  const [loading, setLoading] = useState(true);

  const fetchSummary = async () => {
    try {
      const [incomeRes, billsRes, receivableRes] = await Promise.all([
        supabase.from('daily_income').select('amount'),
        supabase.from('bills').select('amount, is_paid'),
        supabase.from('accounts_receivable').select('amount, is_paid'),
      ]);

      const income = incomeRes.data as DailyIncome[] || [];
      const bills = billsRes.data as Bill[] || [];
      const receivables = receivableRes.data as AccountReceivable[] || [];

      const totalIncome = income.reduce((sum, item) => sum + Number(item.amount), 0);
      const totalBillsPending = bills
        .filter((b) => !b.is_paid)
        .reduce((sum, item) => sum + Number(item.amount), 0);
      const totalBillsPaid = bills
        .filter((b) => b.is_paid)
        .reduce((sum, item) => sum + Number(item.amount), 0);
      const totalReceivablePending = receivables
        .filter((r) => !r.is_paid)
        .reduce((sum, item) => sum + Number(item.amount), 0);
      const totalReceivablePaid = receivables
        .filter((r) => r.is_paid)
        .reduce((sum, item) => sum + Number(item.amount), 0);

      const currentBalance = totalIncome - totalBillsPaid + totalReceivablePaid;

      setSummary({
        totalIncome,
        totalBillsPending,
        totalBillsPaid,
        totalReceivablePending,
        totalReceivablePaid,
        currentBalance,
      });
    } catch (error) {
      console.error('Error fetching summary:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-gray-600">Cargando...</div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-medium opacity-90">Saldo Total</h3>
          <DollarSign className="w-8 h-8 opacity-80" />
        </div>
        <p className="text-3xl font-bold">${summary.currentBalance.toFixed(2)}</p>
        <p className="text-sm opacity-80 mt-1">Balance actual del negocio</p>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-medium text-gray-700">Ingresos Totales</h3>
          <TrendingUp className="w-8 h-8 text-green-500" />
        </div>
        <p className="text-3xl font-bold text-gray-900">${summary.totalIncome.toFixed(2)}</p>
        <p className="text-sm text-gray-600 mt-1">Producido registrado</p>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-medium text-gray-700">Facturas por Pagar</h3>
          <TrendingDown className="w-8 h-8 text-red-500" />
        </div>
        <p className="text-3xl font-bold text-gray-900">${summary.totalBillsPending.toFixed(2)}</p>
        <p className="text-sm text-gray-600 mt-1">Pendientes de pago</p>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-medium text-gray-700">Facturas Pagadas</h3>
          <TrendingDown className="w-8 h-8 text-gray-400" />
        </div>
        <p className="text-3xl font-bold text-gray-900">${summary.totalBillsPaid.toFixed(2)}</p>
        <p className="text-sm text-gray-600 mt-1">Ya abonadas</p>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-medium text-gray-700">Cuentas por Cobrar</h3>
          <AlertCircle className="w-8 h-8 text-orange-500" />
        </div>
        <p className="text-3xl font-bold text-gray-900">${summary.totalReceivablePending.toFixed(2)}</p>
        <p className="text-sm text-gray-600 mt-1">Pendientes de cobro</p>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-medium text-gray-700">Cobros Realizados</h3>
          <TrendingUp className="w-8 h-8 text-blue-500" />
        </div>
        <p className="text-3xl font-bold text-gray-900">${summary.totalReceivablePaid.toFixed(2)}</p>
        <p className="text-sm text-gray-600 mt-1">Ya cobrados</p>
      </div>
    </div>
  );
}
