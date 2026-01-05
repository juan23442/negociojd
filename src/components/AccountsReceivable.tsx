import { useState, useEffect } from 'react';
import { Plus, Users, CheckCircle, Clock, Trash2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { AccountReceivable } from '../lib/types';

interface AccountsReceivableProps {
  onUpdate?: () => void;
}

export function AccountsReceivableComponent({ onUpdate }: AccountsReceivableProps) {
  const [accounts, setAccounts] = useState<AccountReceivable[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    customer_name: '',
    amount: '',
    description: '',
    due_date: '',
  });

  const fetchAccounts = async () => {
    const { data } = await supabase
      .from('accounts_receivable')
      .select('*')
      .order('created_at', { ascending: false });
    if (data) setAccounts(data);
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from('accounts_receivable').insert({
      customer_name: formData.customer_name,
      amount: parseFloat(formData.amount),
      description: formData.description,
      due_date: formData.due_date || null,
    });

    if (!error) {
      setFormData({ customer_name: '', amount: '', description: '', due_date: '' });
      setShowForm(false);
      fetchAccounts();
      onUpdate?.();
    }
  };

  const handleTogglePaid = async (account: AccountReceivable) => {
    const { error } = await supabase
      .from('accounts_receivable')
      .update({
        is_paid: !account.is_paid,
        paid_date: !account.is_paid ? new Date().toISOString().split('T')[0] : null,
      })
      .eq('id', account.id);

    if (!error) {
      fetchAccounts();
      onUpdate?.();
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('accounts_receivable').delete().eq('id', id);
    if (!error) {
      fetchAccounts();
      onUpdate?.();
    }
  };

  const getDaysUntilDue = (dueDate: string | null) => {
    if (!dueDate) return null;
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Cuentas por Cobrar</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Nueva Cuenta
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-gray-50 p-4 rounded-lg mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nombre del Cliente
              </label>
              <input
                type="text"
                value={formData.customer_name}
                onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
                placeholder="Juan Perez"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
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
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Descripcion
              </label>
              <input
                type="text"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Venta a credito"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Fecha de Vencimiento (Opcional)
              </label>
              <input
                type="date"
                value={formData.due_date}
                onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <button
              type="submit"
              className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg transition-colors"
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
        {accounts.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No hay cuentas por cobrar
          </div>
        ) : (
          accounts.map((account) => {
            const daysUntilDue = account.due_date ? getDaysUntilDue(account.due_date) : null;
            const isOverdue = daysUntilDue !== null && daysUntilDue < 0 && !account.is_paid;

            return (
              <div
                key={account.id}
                className={`flex items-center justify-between p-4 rounded-lg transition-colors ${
                  account.is_paid
                    ? 'bg-gray-50 opacity-75'
                    : isOverdue
                    ? 'bg-red-50 border-2 border-red-200'
                    : 'bg-gray-50 hover:bg-gray-100'
                }`}
              >
                <div className="flex items-center gap-4 flex-1">
                  <Users className={`w-5 h-5 ${account.is_paid ? 'text-gray-400' : 'text-gray-600'}`} />
                  <div className="flex-1">
                    <p className={`font-semibold ${account.is_paid ? 'text-gray-500 line-through' : 'text-gray-800'}`}>
                      {account.customer_name}
                    </p>
                    <p className="text-sm text-gray-600">{account.description}</p>
                    <div className="flex items-center gap-3 mt-1">
                      {account.due_date && (
                        <>
                          <p className="text-xs text-gray-500">
                            Vence: {new Date(account.due_date).toLocaleDateString('es-ES')}
                          </p>
                          {!account.is_paid && daysUntilDue !== null && (
                            <span
                              className={`text-xs font-medium px-2 py-1 rounded ${
                                isOverdue
                                  ? 'bg-red-200 text-red-800'
                                  : 'bg-blue-200 text-blue-800'
                              }`}
                            >
                              {isOverdue
                                ? `Vencida hace ${Math.abs(daysUntilDue)} dias`
                                : `${daysUntilDue} dias restantes`}
                            </span>
                          )}
                        </>
                      )}
                      {account.is_paid && account.paid_date && (
                        <span className="text-xs font-medium px-2 py-1 rounded bg-green-200 text-green-800">
                          Cobrado el {new Date(account.paid_date).toLocaleDateString('es-ES')}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`text-lg font-bold ${account.is_paid ? 'text-gray-400' : 'text-orange-600'}`}>
                    ${Number(account.amount).toFixed(2)}
                  </span>
                  <button
                    onClick={() => handleTogglePaid(account)}
                    className={`p-2 rounded-lg transition-colors ${
                      account.is_paid
                        ? 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                        : 'bg-green-100 text-green-600 hover:bg-green-200'
                    }`}
                    title={account.is_paid ? 'Marcar como pendiente' : 'Marcar como cobrado'}
                  >
                    {account.is_paid ? <Clock className="w-5 h-5" /> : <CheckCircle className="w-5 h-5" />}
                  </button>
                  <button
                    onClick={() => handleDelete(account.id)}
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
