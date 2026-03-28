import { useState } from 'react';
import { usePregnancies, useUpdatePregnancy } from '../hooks/api';
import Card from '../components/Card';
import StatusBadge from '../components/StatusBadge';
import Pagination from '../components/Pagination';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Pregnancies() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const { data, isLoading } = usePregnancies({ page, status });
  const updatePregnancy = useUpdatePregnancy();

  const handleMarkDelivered = (id: string) => {
    updatePregnancy.mutate({
      id,
      data: {
        status: 'delivered',
        actualCalvingDate: new Date().toISOString(),
      } as any,
    });
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Pregnancy Timeline</h1>

      <Card>
        <div className="flex space-x-3">
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="border rounded-md px-3 py-1.5 text-sm focus:ring-2 focus:ring-ranch-500 outline-none"
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="delivered">Delivered</option>
            <option value="lost">Lost</option>
          </select>
        </div>
      </Card>

      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <>
          {/* Gantt-style timeline */}
          <Card title="Timeline View">
            <div className="space-y-2">
              {data?.data.map((p) => {
                const cow = typeof p.cow === 'object' ? p.cow : null;
                const conceptionDate = new Date(p.conceptionDate);
                const dueDate = new Date(p.expectedDueDate);
                const now = Date.now();
                const totalDays = (dueDate.getTime() - conceptionDate.getTime()) / (1000 * 60 * 60 * 24);
                const elapsedDays = (now - conceptionDate.getTime()) / (1000 * 60 * 60 * 24);
                const progress = Math.min(100, Math.max(0, (elapsedDays / totalDays) * 100));
                const daysRemaining = Math.ceil((dueDate.getTime() - now) / (1000 * 60 * 60 * 24));

                return (
                  <div key={p._id} className="flex items-center space-x-3">
                    <div className="w-24 text-sm font-medium truncate">
                      {cow?.tag || 'Unknown'}
                    </div>
                    <div className="flex-1">
                      <div className="w-full bg-gray-200 rounded-full h-4 relative">
                        <div
                          className={`h-4 rounded-full ${
                            p.status === 'delivered'
                              ? 'bg-blue-500'
                              : p.status === 'lost'
                                ? 'bg-red-500'
                                : progress > 90
                                  ? 'bg-orange-500'
                                  : 'bg-ranch-500'
                          }`}
                          style={{ width: `${p.status === 'delivered' ? 100 : progress}%` }}
                        />
                        <span className="absolute inset-0 flex items-center justify-center text-xs font-medium text-white mix-blend-difference">
                          {p.status === 'delivered'
                            ? 'Delivered'
                            : p.status === 'lost'
                              ? 'Lost'
                              : `${Math.round(progress)}%`}
                        </span>
                      </div>
                    </div>
                    <div className="w-24 text-right text-xs text-gray-500">
                      {p.status === 'active' &&
                        (daysRemaining > 0
                          ? `${daysRemaining}d left`
                          : 'Overdue')}
                    </div>
                    <StatusBadge status={p.status} />
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Table view */}
          <Card title="Details">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500 border-b">
                    <th className="pb-2 pr-4">Cow</th>
                    <th className="pb-2 pr-4">Conception</th>
                    <th className="pb-2 pr-4">Expected Due</th>
                    <th className="pb-2 pr-4">Checkups</th>
                    <th className="pb-2 pr-4">Status</th>
                    <th className="pb-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data?.data.map((p) => {
                    const cow = typeof p.cow === 'object' ? p.cow : null;
                    return (
                      <tr key={p._id} className="border-b hover:bg-gray-50">
                        <td className="py-2 pr-4 font-medium">
                          {cow?.tag || 'Unknown'}
                        </td>
                        <td className="py-2 pr-4">
                          {new Date(p.conceptionDate).toLocaleDateString()}
                        </td>
                        <td className="py-2 pr-4">
                          {new Date(p.expectedDueDate).toLocaleDateString()}
                        </td>
                        <td className="py-2 pr-4">{p.checkups.length}</td>
                        <td className="py-2 pr-4">
                          <StatusBadge status={p.status} />
                        </td>
                        <td className="py-2">
                          {p.status === 'active' && (
                            <button
                              onClick={() => handleMarkDelivered(p._id)}
                              className="text-blue-600 hover:text-blue-800 text-xs font-medium"
                            >
                              Mark Delivered
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {data && (
              <Pagination
                page={data.page}
                pages={data.pages}
                total={data.total}
                onPageChange={setPage}
              />
            )}
          </Card>
        </>
      )}
    </div>
  );
}
