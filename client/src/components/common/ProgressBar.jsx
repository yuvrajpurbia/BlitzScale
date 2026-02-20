const ProgressBar = ({ progress = 0, showLabel = true, className = '' }) => {
  const normalizedProgress = Math.min(100, Math.max(0, progress));

  const getColorClass = () => {
    if (normalizedProgress === 100) return 'bg-green-500';
    if (normalizedProgress >= 70) return 'bg-blue-500';
    if (normalizedProgress >= 30) return 'bg-yellow-500';
    return 'bg-gray-400';
  };

  return (
    <div className={`w-full ${className}`}>
      <div className="flex justify-between items-center mb-1">
        {showLabel && (
          <span className="text-sm font-medium text-gray-700">Progress</span>
        )}
        <span className="text-sm font-medium text-gray-700">
          {normalizedProgress}%
        </span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${getColorClass()}`}
          style={{ width: `${normalizedProgress}%` }}
        />
      </div>
    </div>
  );
};

export default ProgressBar;
