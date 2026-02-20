import { QueueHealthCard } from '../../components/admin';
import { Card } from '../../components/common';

const QueuePage = () => {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Queue Health</h1>
        <p className="text-gray-500">Monitor order processing queue in real-time</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <QueueHealthCard detailed />

        <Card>
          <h3 className="font-semibold text-gray-900 mb-4">How the Queue Works</h3>
          <div className="space-y-4 text-sm text-gray-600">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-yellow-600 font-bold">1</span>
              </div>
              <div>
                <p className="font-medium text-gray-900">Waiting</p>
                <p>Orders waiting in queue to be processed</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-blue-600 font-bold">2</span>
              </div>
              <div>
                <p className="font-medium text-gray-900">Active</p>
                <p>Orders currently being processed by workers</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-green-600 font-bold">3</span>
              </div>
              <div>
                <p className="font-medium text-gray-900">Completed</p>
                <p>Successfully processed orders</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-red-600 font-bold">4</span>
              </div>
              <div>
                <p className="font-medium text-gray-900">Failed</p>
                <p>Orders that failed after 3 retry attempts</p>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <Card className="mt-6">
        <h3 className="font-semibold text-gray-900 mb-4">Queue Configuration</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-sm text-gray-500">Worker Concurrency</p>
            <p className="text-2xl font-bold text-gray-900">5</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-sm text-gray-500">Max Retries</p>
            <p className="text-2xl font-bold text-gray-900">3</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-sm text-gray-500">Backoff Type</p>
            <p className="text-2xl font-bold text-gray-900">Exponential</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-sm text-gray-500">Lock Duration</p>
            <p className="text-2xl font-bold text-gray-900">30s</p>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default QueuePage;
