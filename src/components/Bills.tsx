import { useState, useEffect } from 'react';
import { Plus, FileText, CheckCircle, Clock, Trash2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Bill } from '../lib/types';

interface BillsProps {
  onUpdate?: () => void;
}

export function BillsComponent({ onUpdate }: BillsProps) {
  const [bills, setBills] = useState<Bill[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    due_date: '',
  });

  const fetchBills = async () => {
    const { data } = await supabase
      .from('bills')
      .select('*')
      .order('due_date', { ascending: true });
    if (data) setBills(data);
  };

  useEffect(() => {
    fetchBills();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from('bills').insert({
      description: formData.description,
      amount: parseFloat(formData.amount),
      due_date: formData.due_date,
    });

    if (!error) {
      setFormData({ description: '', amount: '', due_date: '' });
      setShowForm(false);
      fetchBills();
      onUpdate?.();
    }
  };

  const handleTogglePaid = async (bill: Bill) => {
    const { error } = await supabase
      .from('bills')
      .update({
        is_paid: !bill.is_paid,
        paid_date: !bill.is_paid ? new Date().toISOString().split('T')[0] : null,
      })
      .eq('id', bill.id);

    if (!error) {
      fetchBills();
      onUpdate?.();
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('bills').delete().eq('id', id);
    if (!error) {
      fetchBills();
      onUpdate?.();
    }
  };

  const getDaysUntilDue = (dueDate: string) => {
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Facturas por Pagar</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Nueva Factura
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-gray-50 p-4 rounded-lg mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Descripcion
              </label>
              <input
                type="text"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Alquiler, servicios, etc."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Monto
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                placeholder="0.00"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Fecha de Vencimiento
              </label>
              <input
                type="date"
                value={formData.due_date}
                onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                required
              />
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <button
              type="submit"
              className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition-colors"
            >
              Guardar
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-lg transition-colors"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {bills.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No hay facturas registradas
          </div>
        ) : (
          bills.map((bill) => {
            const daysUntilDue = getDaysUntilDue(bill.due_date);
            const isOverdue = daysUntilDue < 0 && !bill.is_paid;
            const isDueSoon = daysUntilDue <= 3 && daysUntilDue >= 0 && !bill.is_paid;

            return (
              <div
                key={bill.id}
                className={`flex items-center justify-between p-4 rounded-lg transition-colors ${
                  bill.is_paid
                    ? 'bg-gray-50 opacity-75'
                    : isOverdue
                    ? 'bg-red-50 border-2 border-red-200'
                    : isDueSoon
                    ? 'bg-yellow-50 border-2 border-yellow-200'
                    : 'bg-gray-50 hover:bg-gray-100'
                }`}
              >
                <div className="flex items-center gap-4 flex-1">
                  <FileText className={`w-5 h-5 ${bill.is_paid ? 'text-gray-400' : 'text-gray-600'}`} />
                  <div className="flex-1">
                    <p className={`font-semibold ${bill.is_paid ? 'text-gray-500 line-through' : 'text-gray-800'}`}>
                      {bill.description}
                    </p>
                    <div className="flex items-center gap-3 mt-1">
                      <p className="text-sm text-gray-600">
                        Vence: {new Date(bill.due_date).toLocaleDateString('es-ES')}
                      </p>
                      {!bill.is_paid && (
                        <span
                          className={`text-xs font-medium px-2 py-1 rounded ${
                            isOverdue
                              ? 'bg-red-200 text-red-800'
                              : isDueSoon
                              ? 'bg-yellow-200 text-yellow-800'
                              : 'bg-blue-200 text-blue-800'
                          }`}
                        >
                          {isOverdue
                            ? `Vencida hace ${Math.abs(daysUntilDue)} dias`
                            : isDueSoon
                            ? `Vence en ${daysUntilDue} dias`
                            : `${daysUntilDue} dias restantes`}
                        </span>
                      )}
                      {bill.is_paid && bill.paid_date && (
                        <span className="text-xs font-medium px-2 py-1 rounded bg-green-200 text-green-800">
                          Pagada el {new Date(bill.paid_date).toLocaleDateString('es-ES')}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`text-lg font-bold ${bill.is_paid ? 'text-gray-400' : 'text-red-600'}`}>
                    ${Number(bill.amount).toFixed(2)}
                  </span>
                  <button
                    onClick={() => handleTogglePaid(bill)}
                    className={`p-2 rounded-lg transition-colors ${
                      bill.is_paid
                        ? 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                        : 'bg-green-100 text-green-600 hover:bg-green-200'
                    }`}
                    title={bill.is_paid ? 'Marcar como pendiente' : 'Marcar como pagada'}
                  >
                    {bill.is_paid ? <Clock className="w-5 h-5" /> : <CheckCircle className="w-5 h-5" />}
                  </button>
                  <button
                    onClick={() => handleDelete(bill.id)}
                    className="text-red-500 hover:text-red-700 transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
