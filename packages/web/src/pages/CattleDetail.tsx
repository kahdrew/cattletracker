import { useParams, Link } from 'react-router-dom';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useCattle, useFertility, useNutritionSummary } from '../hooks/api';
import Card from '../components/Card';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';

export default function CattleDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: animal, isLoading } = useCattle(id!);
  const { data: fertility } = useFertility(id!);
  const { data: nutritionSummary } = useNutritionSummary(id!, 'month');

  if (isLoading || !animal) return <LoadingSpinner />;

  const ageMonths = Math.floor(
    (Date.now() - new Date(animal.dateOfBirth).getTime()) /
      (1000 * 60 * 60 * 24 * 30.44),
  );
  const ageStr =
    ageMonths >= 12
      ? `${Math.floor(ageMonths / 12)} years ${ageMonths % 12} months`
      : `${ageMonths} months`;

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <Link to="/cattle" className="text-ranch-600 hover:underline text-sm">
          &larr; Back to list
        </Link>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {animal.tag}
            {animal.name && (
              <span className="text-gray-500 font-normal ml-2">
                ({animal.name})
              </span>
            )}
          </h1>
          <p className="text-gray-500">
            {animal.breed} &bull; {animal.sex} &bull; {ageStr} &bull;{' '}
            {animal.weight} kg
          </p>
        </div>
        <StatusBadge status={animal.reproductiveStatus} />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Fertility Score */}
        {['cow', 'heifer'].includes(animal.sex) && fertility && (
          <Card title="Fertility Assessment">
            <div className="flex items-center space-x-4 mb-4">
              <div
                className={`text-4xl font-bold ${
                  fertility.score >= 75
                    ? 'text-green-600'
                    : fertility.score >= 55
                      ? 'text-yellow-600'
                      : fertility.score >= 30
                        ? 'text-orange-600'
                        : 'text-red-600'
                }`}
              >
                {fertility.score}
              </div>
              <div>
                <StatusBadge status={fertility.category} />
                <p className="text-sm text-gray-500 mt-1">out of 100</p>
              </div>
            </div>
            <div className="space-y-2">
              {fertility.breakdown.map((b, i) => (
                <div key={i}>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">
                      {b.factor} ({b.weight}%)
                    </span>
                    <span className="font-medium">{b.score}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                    <div
                      className={`h-2 rounded-full ${
                        b.score >= 75
                          ? 'bg-green-500'
                          : b.score >= 50
                            ? 'bg-yellow-500'
                            : 'bg-red-500'
                      }`}
                      style={{ width: `${b.score}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">{b.notes}</p>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Nutrition Summary */}
        <Card title="Nutrition (Last 30 Days)">
          {nutritionSummary ? (
            <div>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-2xl font-bold text-ranch-600">
                    {nutritionSummary.avgDailyFeedKg}
                  </p>
                  <p className="text-xs text-gray-500">Avg Daily Feed (kg)</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-ranch-600">
                    {nutritionSummary.totalFeedKg}
                  </p>
                  <p className="text-xs text-gray-500">Total Feed (kg)</p>
                </div>
              </div>
              {nutritionSummary.bcsHistory.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">
                    Body Condition Score Trend
                  </p>
                  <div className="h-40">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={nutritionSummary.bcsHistory}>
                        <XAxis
                          dataKey="date"
                          tickFormatter={(d) =>
                            new Date(d).toLocaleDateString(undefined, {
                              month: 'short',
                              day: 'numeric',
                            })
                          }
                          tick={{ fontSize: 10 }}
                        />
                        <YAxis domain={[1, 9]} tick={{ fontSize: 10 }} />
                        <Tooltip
                          labelFormatter={(d) =>
                            new Date(d).toLocaleDateString()
                          }
                        />
                        <Line
                          type="monotone"
                          dataKey="bcs"
                          stroke="#16a34a"
                          strokeWidth={2}
                          dot={{ r: 3 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
              {nutritionSummary.logCount === 0 && (
                <p className="text-sm text-gray-500">
                  No nutrition logs for this period.
                </p>
              )}
            </div>
          ) : (
            <p className="text-sm text-gray-500">Loading nutrition data...</p>
          )}
        </Card>

        {/* Calving History */}
        <Card title="Calving History">
          {animal.calvingHistory.length > 0 ? (
            <div className="space-y-2">
              {animal.calvingHistory.map((c, i) => (
                <div
                  key={i}
                  className="flex justify-between text-sm border-b pb-2"
                >
                  <span>{new Date(c.date).toLocaleDateString()}</span>
                  <span className="font-medium">{c.calfTag}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500">No calving history.</p>
          )}
        </Card>

        {/* Cycle Log */}
        {['cow', 'heifer'].includes(animal.sex) && (
          <Card title="Estrus Cycle Log">
            {animal.cycleLog.length > 0 ? (
              <div className="space-y-2">
                {animal.cycleLog.slice(-10).map((c, i) => (
                  <div
                    key={i}
                    className="flex justify-between text-sm border-b pb-2"
                  >
                    <span>
                      {new Date(c.estrusStart).toLocaleDateString()}
                    </span>
                    <span className="text-gray-500">
                      {c.estrusEnd
                        ? `${Math.round(
                            (new Date(c.estrusEnd).getTime() -
                              new Date(c.estrusStart).getTime()) /
                              (1000 * 60 * 60),
                          )} hrs`
                        : 'Ongoing'}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">No cycle data recorded.</p>
            )}
          </Card>
        )}
      </div>
    </div>
  );
}
