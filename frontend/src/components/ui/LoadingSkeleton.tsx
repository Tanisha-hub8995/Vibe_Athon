const LoadingSkeleton = ({ variant = 'card', count = 4 }: { variant?: 'card' | 'list' | 'detail'; count?: number }) => {
  if (variant === 'detail') {
    return (
      <div className="animate-pulse">
        <div className="skeleton w-full h-64 mb-6" />
        <div className="px-4 space-y-4">
          <div className="skeleton h-8 w-3/4" />
          <div className="skeleton h-4 w-1/2" />
          <div className="skeleton h-20 w-full" />
          <div className="flex gap-4">
            <div className="skeleton h-10 w-24 rounded-full" />
            <div className="skeleton h-10 w-24 rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'list') {
    return (
      <div className="space-y-3">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="flex gap-3 p-3 rounded-xl" style={{ background: 'var(--glass-bg)' }}>
            <div className="skeleton w-16 h-16 rounded-lg flex-shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="skeleton h-4 w-3/4" />
              <div className="skeleton h-3 w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="rounded-xl overflow-hidden" style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}>
          <div className="skeleton h-44" />
          <div className="p-4 space-y-3">
            <div className="skeleton h-5 w-3/4" />
            <div className="skeleton h-3 w-1/2" />
            <div className="flex justify-between pt-3">
              <div className="skeleton h-4 w-12" />
              <div className="skeleton h-4 w-20" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default LoadingSkeleton;
