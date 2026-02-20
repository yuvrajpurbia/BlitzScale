import { useEffect, useState } from 'react';
import { useGetOrderStatusQuery } from '../features/orders/ordersApiSlice';
import { POLLING_INTERVALS } from '../utils/constants';

export const useOrderPolling = (orderId, options = {}) => {
  const {
    pollingInterval = POLLING_INTERVALS.ORDER_STATUS,
    stopOnComplete = true,
    maxPolls = 60, // Stop after 2 minutes (60 polls at 2s interval)
  } = options;

  const [pollCount, setPollCount] = useState(0);
  const [shouldPoll, setShouldPoll] = useState(true);

  const { data, isLoading, error, refetch } = useGetOrderStatusQuery(orderId, {
    pollingInterval: shouldPoll ? pollingInterval : 0,
    skip: !orderId,
  });

  useEffect(() => {
    if (!data?.data) return;

    const status = data.data.status;

    // Stop polling on terminal states
    if (stopOnComplete && ['completed', 'failed', 'cancelled'].includes(status)) {
      setShouldPoll(false);
    }

    // Stop after max polls
    setPollCount((prev) => {
      const newCount = prev + 1;
      if (newCount >= maxPolls) {
        setShouldPoll(false);
      }
      return newCount;
    });
  }, [data, stopOnComplete, maxPolls]);

  const stopPolling = () => setShouldPoll(false);

  const resumePolling = () => {
    setShouldPoll(true);
    setPollCount(0);
  };

  return {
    orderStatus: data?.data,
    isLoading,
    error,
    isPolling: shouldPoll,
    pollCount,
    stopPolling,
    resumePolling,
    refetch,
  };
};
