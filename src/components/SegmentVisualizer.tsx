import { Segment } from '../types/memory';

interface SegmentVisualizerProps {
  segments: Segment[];
  memorySize: number;
  highlightedSegmentId?: number;
}

export function SegmentVisualizer({ segments, memorySize, highlightedSegmentId }: SegmentVisualizerProps) {
  return (
    <div className="space-y-4">
      <div className="relative h-96 bg-gray-100 border-2 border-gray-300 rounded-lg overflow-hidden">
        <div className="absolute inset-0 flex flex-col">
          {segments.map((segment) => {
            const heightPercent = (segment.limit / memorySize) * 100;
            const topPercent = (segment.base / memorySize) * 100;
            const isHighlighted = segment.id === highlightedSegmentId;

            return (
              <div
                key={segment.id}
                className={`absolute w-full border-2 transition-all duration-300 ${
                  isHighlighted
                    ? 'border-green-500 bg-green-200 z-10'
                    : 'border-blue-500 bg-blue-100'
                }`}
                style={{
                  height: `${heightPercent}%`,
                  top: `${topPercent}%`,
                }}
              >
                <div className="p-2 text-sm">
                  <div className="font-bold">{segment.name}</div>
                  <div className="text-xs text-gray-700">
                    Base: {segment.base} | Limit: {segment.limit}
                  </div>
                  <div className="text-xs text-gray-600">
                    Range: {segment.base}-{segment.base + segment.limit - 1}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
