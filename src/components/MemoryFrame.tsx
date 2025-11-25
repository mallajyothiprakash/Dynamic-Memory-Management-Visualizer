import { Frame } from '../types/memory';

interface MemoryFrameProps {
  frame: Frame;
  highlighted?: boolean;
}

export function MemoryFrame({ frame, highlighted = false }: MemoryFrameProps) {
  return (
    <div
      className={`border-2 rounded-lg p-4 transition-all duration-300 ${
        frame.isEmpty
          ? 'border-gray-300 bg-gray-50'
          : highlighted
          ? 'border-green-500 bg-green-50'
          : 'border-blue-500 bg-blue-50'
      }`}
    >
      <div className="text-xs font-semibold text-gray-600 mb-2">
        Frame {frame.id}
      </div>
      <div className="text-center">
        {frame.isEmpty ? (
          <span className="text-gray-400 text-sm">Empty</span>
        ) : (
          <div>
            <div className="text-lg font-bold text-blue-700">
              Page {frame.pageId}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
