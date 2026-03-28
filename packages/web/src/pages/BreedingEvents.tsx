import { useState } from 'react';
import {
  useBreedingEvents,
  useDetectBreeding,
  useConfirmBreeding,
  useDismissBreeding,
} from '../hooks/api';
import Card from '../components/Card';
import StatusBadge from '../components/StatusBadge';
import Pagination from '../components/Pagination';
import LoadingSpinner from '../components/LoadingSpinner';

export default function BreedingEvents() {
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState('');
  const { data, isLoading } = useBreedingEvents({ page, confirmed: filter });
  const detect = useDetectBreeding();
  const confirm = useConfirmBreeding();
  const dismiss = useDismissBreeding();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Breeding Events</h1>
        <button
          onClick={() => detect.mutate()}
          disabled={detect.isPending}
          className="bg-ranch-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-ranch-700 disabled:opacity-50"
        >
          {detect.isPending ? 'Detecting...' : 'Run Detection'}
        </button>
      </div>

      {detect.isSuccess && (
        <div className="bg-green-50 text-green-800 px-4 py-2 rounded-md text-sm">
          Detection complete: {(detect.data as any)?.detected || 0} new events found.
        </div>
      )}

      {/* Filter */}
      <Card>
        <div className="flex space-x-3">
          <select
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value);
              setPage(1);
            }}
            className="border rounded-md px-3 py-1.5 text-sm focus:ring-2 focus:ring-ranch-500 outline-none"
          >
            <option value="">All Events</option>
            <option value="true">Confirmed</option>
            <option value="false">Unconfirmed</option>
          </select>
        </div>
      </Card>

      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b">
                  <th className="pb-2 pr-4">Bull</th>
                  <th className="pb-2 pr-4">Cow/Heifer</th>
                  <th className="pb-2 pr-4">Date</th>
                  <th className="pb-2 pr-4">Duration</th>
                  <th className="pb-2 pr-4">Confidence</th>
                  <th className="pb-2 pr-4">Status</th>
                  <th className="pb-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data?.data.map((evt) => {
                  const bull = typeof evt.bull === 'object' ? evt.bull : null;
                  const cow = typeof evt.cow === 'object' ? evt.cow : null;
                  return (
                    <tr key={evt._id} className="border-b hover:bg-gray-50">
                      <td className="py-2 pr-4 font-medium">
                        {bull?.tag || 'Unknown'}
                        <span className="text-gray-400 text-xs ml-1">
                          {bull?.breed}
                        </span>
                      </td>
                      <td className="py-2 pr-4 font-medium">
                        {cow?.tag || 'Unknown'}
                        <span className="text-gray-400 text-xs ml-1">
                          {cow?.breed}
                        </span>
                      </td>
                      <td className="py-2 pr-4">
                        {new Date(evt.startTime).toLocaleString()}
                      </td>
                      <td className="py-2 pr-4">{evt.durationMinutes} min</td>
                      <td className="py-2 pr-4">
                        <StatusBadge status={evt.confidence} />
                      </td>
                      <td className="py-2 pr-4">
                        {evt.confirmed ? (
                          <StatusBadge status="confirmed" />
                        ) : (
                          <span className="text-gray-400 text-xs">Pending</span>
                        )}
                      </td>
                      <td className="py-2">
                        {!evt.confirmed && (
                          <div className="flex space-x-2">
                            <button
                              onClick={() => confirm.mutate(evt._id)}
                              className="text-green-600 hover:text-green-800 text-xs font-medium"
                            >
                              Confirm
                            </button>
                            <button
                              onClick={() => dismiss.mutate(evt._id)}
                              className="text-red-600 hover:text-red-800 text-xs font-medium"
                            >
                              Dismiss
                            </button>
                          </div>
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
      )}
    </div>
  );
}
