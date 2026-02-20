import { useCountdown } from '../../hooks/useCountdown';

const Countdown = ({ endDate, label = 'Ends in:', className = '' }) => {
  const { days, hours, minutes, seconds, isExpired } = useCountdown(endDate);

  if (isExpired) {
    return (
      <span className={`text-red-500 font-semibold ${className}`}>
        Sale Ended
      </span>
    );
  }

  const TimeBlock = ({ value, unit }) => (
    <div className="flex flex-col items-center">
      <span className="text-xl font-bold text-primary-600 bg-primary-50 px-2 py-1 rounded">
        {String(value).padStart(2, '0')}
      </span>
      <span className="text-xs text-gray-500 mt-1">{unit}</span>
    </div>
  );

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {label && <span className="text-sm text-gray-600 mr-2">{label}</span>}
      <div className="flex gap-1 items-center">
        {days > 0 && (
          <>
            <TimeBlock value={days} unit="days" />
            <span className="text-xl font-bold text-gray-400">:</span>
          </>
        )}
        <TimeBlock value={hours} unit="hrs" />
        <span className="text-xl font-bold text-gray-400">:</span>
        <TimeBlock value={minutes} unit="min" />
        <span className="text-xl font-bold text-gray-400">:</span>
        <TimeBlock value={seconds} unit="sec" />
      </div>
    </div>
  );
};

export default Countdown;
