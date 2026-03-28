import { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useCattleList, useNutritionLogs, useNutritionSummary, useCreateNutritionLog } from '../hooks/api';
import Card from '../components/Card';
import LoadingSpinner from '../components/LoadingSpinner';

const FEED_TYPES = ['Hay', 'Silage', 'Grain Mix', 'Pasture Grass', 'Alfalfa', 'Corn', 'Barley'];

export default function Nutrition() {
  const [selectedAnimal, setSelectedAnimal] = useState('');
  const [search, setSearch] = useState('');
  const cattle = useCattleList({ page: 1, search, limit: 20 } as any);
  const logs = useNutritionLogs(selectedAnimal);
  const summary = useNutritionSummary(selectedAnimal, 'month');
  const createLog = useCreateNutritionLog();

  // Form state
  const [feedType, setFeedType] = useState('Hay');
  const [quantity, setQuantity] = useState('');
  const [bcs, setBcs] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAnimal || !quantity) return;
    createLog.mutate({
      animalId: selectedAnimal,
      data: {
        feedType,
        quantityKg: parseFloat(quantity),
        bodyConditionScore: bcs ? parseInt(bcs) : undefined,
        date: new Date().toISOString(),
      } as any,
    });
    setQuantity('');
    setBcs('');
  };

  const feedTypeData = summary.data
    ? Object.entries(summary.data.feedTypes).map(([name, value]) => ({
        name,
        kg: value,
      }))
    : [];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Nutrition Manager</h1>

      {/* Animal selector */}
      <Card>
        <div className="flex flex-wrap gap-3">
          <input
            type="text"
            placeholder="Search animal by tag..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border rounded-md px-3 py-1.5 text-sm w-48 focus:ring-2 focus:ring-ranch-500 outline-none"
          />
          <select
            value={selectedAnimal}
            onChange={(e) => setSelectedAnimal(e.target.value)}
            className="border rounded-md px-3 py-1.5 text-sm focus:ring-2 focus:ring-ranch-500 outline-none min-w-[200px]"
          >
            <option value="">Select an animal</option>
            {cattle.data?.data.map((c) => (
              <option key={c._id} value={c._id}>
                {c.tag} - {c.breed} ({c.sex})
              </option>
            ))}
          </select>
        </div>
      </Card>

      {selectedAnimal && (
        <div className="grid md:grid-cols-2 gap-6">
          {/* Log nutrition form */}
          <Card title="Log Nutrition">
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-sm text-gray-600 mb-1">
                  Feed Type
                </label>
                <select
                  value={feedType}
                  onChange={(e) => setFeedType(e.target.value)}
                  className="w-full border rounded-md px-3 py-1.5 text-sm focus:ring-2 focus:ring-ranch-500 outline-none"
                >
                  {FEED_TYPES.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">
                  Quantity (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full border rounded-md px-3 py-1.5 text-sm focus:ring-2 focus:ring-ranch-500 outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">
                  Body Condition Score (1-9, optional)
                </label>
                <input
                  type="number"
                  min="1"
                  max="9"
                  value={bcs}
                  onChange={(e) => setBcs(e.target.value)}
                  className="w-full border rounded-md px-3 py-1.5 text-sm focus:ring-2 focus:ring-ranch-500 outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={createLog.isPending}
                className="w-full bg-ranch-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-ranch-700 disabled:opacity-50"
              >
                {createLog.isPending ? 'Saving...' : 'Log Entry'}
              </button>
            </form>
          </Card>

          {/* Summary */}
          <Card title="Monthly Summary">
            {summary.isLoading ? (
              <LoadingSpinner />
            ) : summary.data ? (
              <div>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-2xl font-bold text-ranch-600">
                      {summary.data.avgDailyFeedKg}
                    </p>
                    <p className="text-xs text-gray-500">Avg Daily (kg)</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-ranch-600">
                      {summary.data.totalFeedKg}
                    </p>
                    <p className="text-xs text-gray-500">Total (kg)</p>
                  </div>
                </div>
                {feedTypeData.length > 0 && (
                  <div className="h-48">
                    <p className="text-sm font-medium text-gray-700 mb-2">
                      Feed Type Breakdown
                    </p>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={feedTypeData}>
                        <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                        <YAxis tick={{ fontSize: 10 }} />
                        <Tooltip />
                        <Bar dataKey="kg" fill="#16a34a" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-gray-500">Select an animal to view summary.</p>
            )}
          </Card>

          {/* Recent logs */}
          <Card title="Recent Logs" className="md:col-span-2">
            {logs.isLoading ? (
              <LoadingSpinner />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-gray-500 border-b">
                      <th className="pb-2 pr-4">Date</th>
                      <th className="pb-2 pr-4">Feed Type</th>
                      <th className="pb-2 pr-4">Quantity (kg)</th>
                      <th className="pb-2 pr-4">BCS</th>
                      <th className="pb-2">Supplements</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.data?.data.map((log) => (
                      <tr key={log._id} className="border-b">
                        <td className="py-2 pr-4">
                          {new Date(log.date).toLocaleDateString()}
                        </td>
                        <td className="py-2 pr-4">{log.feedType}</td>
                        <td className="py-2 pr-4">{log.quantityKg}</td>
                        <td className="py-2 pr-4">
                          {log.bodyConditionScore || '-'}
                        </td>
                        <td className="py-2">
                          {log.supplements.length > 0
                            ? log.supplements
                                .map((s) => `${s.name} (${s.amountG}g)`)
                                .join(', ')
                            : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {(!logs.data?.data || logs.data.data.length === 0) && (
                  <p className="text-gray-500 text-sm py-4">No nutrition logs yet.</p>
                )}
              </div>
            )}
          </Card>
        </div>
      )}

      {!selectedAnimal && (
        <Card>
          <p className="text-gray-500 text-center py-8">
            Select an animal above to manage nutrition.
          </p>
        </Card>
      )}
    </div>
  );
}
