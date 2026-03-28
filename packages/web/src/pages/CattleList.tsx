import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCattleList } from '../hooks/api';
import Card from '../components/Card';
import StatusBadge from '../components/StatusBadge';
import Pagination from '../components/Pagination';
import LoadingSpinner from '../components/LoadingSpinner';

const SEX_OPTIONS = ['', 'bull', 'cow', 'heifer', 'steer'];
const STATUS_OPTIONS = ['', 'open', 'bred', 'pregnant', 'lactating'];

export default function CattleList() {
  const [page, setPage] = useState(1);
  const [sex, setSex] = useState('');
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');

  const { data, isLoading } = useCattleList({ page, sex, status, search });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Cattle Registry</h1>
        <p className="text-sm text-gray-500">{data?.total || 0} head</p>
      </div>

      {/* Filters */}
      <Card>
        <div className="flex flex-wrap gap-3">
          <input
            type="text"
            placeholder="Search tag or name..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="border rounded-md px-3 py-1.5 text-sm w-48 focus:ring-2 focus:ring-ranch-500 focus:border-ranch-500 outline-none"
          />
          <select
            value={sex}
            onChange={(e) => {
              setSex(e.target.value);
              setPage(1);
            }}
            className="border rounded-md px-3 py-1.5 text-sm focus:ring-2 focus:ring-ranch-500 outline-none"
          >
            <option value="">All Sexes</option>
            {SEX_OPTIONS.filter(Boolean).map((s) => (
              <option key={s} value={s}>
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </option>
            ))}
          </select>
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="border rounded-md px-3 py-1.5 text-sm focus:ring-2 focus:ring-ranch-500 outline-none"
          >
            <option value="">All Statuses</option>
            {STATUS_OPTIONS.filter(Boolean).map((s) => (
              <option key={s} value={s}>
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {/* Table */}
      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b">
                  <th className="pb-2 pr-4">Tag</th>
                  <th className="pb-2 pr-4">Name</th>
                  <th className="pb-2 pr-4">Breed</th>
                  <th className="pb-2 pr-4">Sex</th>
                  <th className="pb-2 pr-4">Age</th>
                  <th className="pb-2 pr-4">Weight</th>
                  <th className="pb-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {data?.data.map((c) => {
                  const ageMonths = Math.floor(
                    (Date.now() - new Date(c.dateOfBirth).getTime()) /
                      (1000 * 60 * 60 * 24 * 30.44),
                  );
                  const ageStr =
                    ageMonths >= 12
                      ? `${Math.floor(ageMonths / 12)}y ${ageMonths % 12}m`
                      : `${ageMonths}m`;
                  return (
                    <tr key={c._id} className="border-b hover:bg-gray-50">
                      <td className="py-2 pr-4">
                        <Link
                          to={`/cattle/${c._id}`}
                          className="text-ranch-600 font-medium hover:underline"
                        >
                          {c.tag}
                        </Link>
                      </td>
                      <td className="py-2 pr-4">{c.name || '-'}</td>
                      <td className="py-2 pr-4">{c.breed}</td>
                      <td className="py-2 pr-4 capitalize">{c.sex}</td>
                      <td className="py-2 pr-4">{ageStr}</td>
                      <td className="py-2 pr-4">{c.weight} kg</td>
                      <td className="py-2">
                        <StatusBadge status={c.reproductiveStatus} />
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
      )}
    </div>
  );
}
