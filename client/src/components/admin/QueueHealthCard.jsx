import { Card, Spinner } from '../common';
import { useGetQueueStatsQuery } from '../../features/orders/ordersApiSlice';
import { POLLING_INTERVALS } from '../../utils/constants';

const QueueHealthCard = ({ detailed = false }) => {
  const { data, isLoading, error } = useGetQueueStatsQuery(undefined, {
    pollingInterval: POLLING_INTERVALS.QUEUE_STATS,
  });

  if (isLoading) {
    return (
      <Card className="flex justify-center items-center py-8">
        <Spinner />
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="text-center py-8">
        <p className="text-red-500">Failed to load queue stats</p>
      </Card>
    );
  }

  const stats = data?.data || { waiting: 0, active: 0, completed: 0, failed: 0 };

  const StatItem = ({ label, value, color }) => (
    <div className="text-center">
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
      <p className="text-xs text-gray-500 mt-1">{label}</p>
    </div>
  );

  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-900">Queue Health</h3>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <span className="text-xs text-gray-500">Live</span>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <StatItem label="Waiting" value={stats.waiting} color="text-yellow-600" />
        <StatItem label="Active" value={stats.active} color="text-blue-600" />
        <StatItem label="Completed" value={stats.completed} color="text-green-600" />
        <StatItem label="Failed" value={stats.failed} color="text-red-600" />
      </div>

      {detailed && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Total Processed</span>
              <span className="font-medium">{stats.completed + stats.failed}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Success Rate</span>
              <span className="font-medium text-green-600">
                {stats.completed + stats.failed > 0
                  ? ((stats.completed / (stats.completed + stats.failed)) * 100).toFixed(1)
                  : 0}%
              </span>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
};

export default QueueHealthCard;
