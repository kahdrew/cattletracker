import { Link } from 'react-router-dom';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import { useCattleList, useBreedingEvents, usePregnancies, useHerdFertility } from '../hooks/api';
import Card from '../components/Card';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';

const PIE_COLORS = ['#16a34a', '#eab308', '#f97316', '#ef4444'];

export default function Dashboard() {
  const cattle = useCattleList({ page: 1 });
  const breeding = useBreedingEvents({ page: 1 });
  const pregnancies = usePregnancies({ page: 1, status: 'active' });
  const fertility = useHerdFertility();

  if (cattle.isLoading) return <LoadingSpinner />;

  const fertData = fertility.data
    ? [
        { name: 'High', value: fertility.data.high },
        { name: 'Moderate', value: fertility.data.moderate },
        { name: 'Low', value: fertility.data.low },
        { name: 'Not Ready', value: fertility.data.notReady },
      ]
    : [];

  // Count by sex
  const sexCounts = cattle.data?.data.reduce(
    (acc, c) => {
      acc[c.sex] = (acc[c.sex] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Ranch Dashboard</h1>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <p className="text-3xl font-bold text-ranch-600">{cattle.data?.total || 0}</p>
          <p className="text-sm text-gray-500 mt-1">Total Head</p>
        </Card>
        <Card>
          <p className="text-3xl font-bold text-blue-600">
            {breeding.data?.total || 0}
          </p>
          <p className="text-sm text-gray-500 mt-1">Breeding Events</p>
        </Card>
        <Card>
          <p className="text-3xl font-bold text-purple-600">
            {pregnancies.data?.total || 0}
          </p>
          <p className="text-sm text-gray-500 mt-1">Active Pregnancies</p>
        </Card>
        <Card>
          <p className="text-3xl font-bold text-green-600">
            {fertility.data?.averageScore || 0}
          </p>
          <p className="text-sm text-gray-500 mt-1">Avg Fertility Score</p>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Fertility pie chart */}
        <Card title="Herd Fertility Distribution">
          {fertility.isLoading ? (
            <LoadingSpinner />
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={fertData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={80}
                    dataKey="value"
                  >
                    {fertData.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        {/* Recent breeding events */}
        <Card
          title="Recent Breeding Events"
          action={
            <Link to="/breeding" className="text-sm text-ranch-600 hover:underline">
              View All
            </Link>
          }
        >
          {breeding.isLoading ? (
            <LoadingSpinner />
          ) : (
            <div className="space-y-3">
              {breeding.data?.data.slice(0, 5).map((evt) => {
                const bull = typeof evt.bull === 'object' ? evt.bull : null;
                const cow = typeof evt.cow === 'object' ? evt.cow : null;
                return (
                  <div
                    key={evt._id}
                    className="flex items-center justify-between text-sm border-b pb-2"
                  >
                    <div>
                      <span className="font-medium">{bull?.tag || 'Unknown'}</span>
                      {' x '}
                      <span className="font-medium">{cow?.tag || 'Unknown'}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-gray-500">{evt.durationMinutes}m</span>
                      <StatusBadge status={evt.confidence} />
                    </div>
                  </div>
                );
              })}
              {(!breeding.data?.data || breeding.data.data.length === 0) && (
                <p className="text-gray-500 text-sm">No breeding events detected yet.</p>
              )}
            </div>
          )}
        </Card>
      </div>

      {/* Upcoming due dates */}
      <Card
        title="Upcoming Due Dates"
        action={
          <Link to="/pregnancies" className="text-sm text-ranch-600 hover:underline">
            View All
          </Link>
        }
      >
        {pregnancies.isLoading ? (
          <LoadingSpinner />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b">
                  <th className="pb-2">Cow</th>
                  <th className="pb-2">Conception</th>
                  <th className="pb-2">Expected Due</th>
                  <th className="pb-2">Days Remaining</th>
                </tr>
              </thead>
              <tbody>
                {pregnancies.data?.data.slice(0, 10).map((p) => {
                  const cow = typeof p.cow === 'object' ? p.cow : null;
                  const daysRemaining = Math.ceil(
                    (new Date(p.expectedDueDate).getTime() - Date.now()) /
                      (1000 * 60 * 60 * 24),
                  );
                  return (
                    <tr key={p._id} className="border-b">
                      <td className="py-2 font-medium">{cow?.tag || 'Unknown'}</td>
                      <td className="py-2">
                        {new Date(p.conceptionDate).toLocaleDateString()}
                      </td>
                      <td className="py-2">
                        {new Date(p.expectedDueDate).toLocaleDateString()}
                      </td>
                      <td className="py-2">
                        <span
                          className={
                            daysRemaining < 30
                              ? 'text-red-600 font-bold'
                              : daysRemaining < 60
                                ? 'text-yellow-600'
                                : 'text-gray-600'
                          }
                        >
                          {daysRemaining > 0 ? `${daysRemaining} days` : 'Overdue!'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {(!pregnancies.data?.data || pregnancies.data.data.length === 0) && (
              <p className="text-gray-500 text-sm py-4">No active pregnancies.</p>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
