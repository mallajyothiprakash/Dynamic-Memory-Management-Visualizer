import { useState, useRef } from 'react';
import { SegmentationSimulator as SegSimulator } from '../utils/segmentation';
import { SegmentVisualizer } from './SegmentVisualizer';
import { Plus, Trash2, Search, RotateCcw } from 'lucide-react';

export function SegmentationSimulator() {
  const [memorySize, setMemorySize] = useState(1024);
  const [segmentName, setSegmentName] = useState('');
  const [segmentSize, setSegmentSize] = useState(0);
  const [accessSegmentId, setAccessSegmentId] = useState('');
  const [accessOffset, setAccessOffset] = useState(0);
  const [message, setMessage] = useState('');
  const [highlightedSegmentId, setHighlightedSegmentId] = useState<number | null>(null);

  const simulatorRef = useRef<SegSimulator>(new SegSimulator(memorySize));

  const resetSimulator = () => {
    simulatorRef.current = new SegSimulator(memorySize);
    setMessage('Simulator reset');
    setHighlightedSegmentId(null);
    setTimeout(() => setMessage(''), 3000);
  };

  const handleAllocate = () => {
    if (!segmentName || segmentSize <= 0) {
      setMessage('Please provide valid segment name and size');
      setTimeout(() => setMessage(''), 3000);
      return;
    }

    const result = simulatorRef.current.allocateSegment(segmentName, segmentSize);
    if (result.success && result.segment) {
      setMessage(`Allocated segment "${segmentName}" at base ${result.segment.base}`);
      setHighlightedSegmentId(result.segment.id);
      setSegmentName('');
      setSegmentSize(0);
    } else {
      setMessage(`Error: ${result.error}`);
    }
    setTimeout(() => {
      setMessage('');
      setHighlightedSegmentId(null);
    }, 3000);
  };

  const handleDeallocate = (segmentId: number) => {
    const success = simulatorRef.current.deallocateSegment(segmentId);
    if (success) {
      setMessage(`Deallocated segment ${segmentId}`);
    } else {
      setMessage(`Error: Segment ${segmentId} not found`);
    }
    setTimeout(() => setMessage(''), 3000);
  };

  const handleAccess = () => {
    const segId = parseInt(accessSegmentId);
    if (isNaN(segId)) {
      setMessage('Please provide valid segment ID');
      setTimeout(() => setMessage(''), 3000);
      return;
    }

    const result = simulatorRef.current.accessSegment(segId, accessOffset);
    if (result.success) {
      setMessage(`Physical address: ${result.address}`);
      setHighlightedSegmentId(segId);
    } else {
      setMessage(`Error: ${result.error}`);
    }
    setTimeout(() => {
      setMessage('');
      setHighlightedSegmentId(null);
    }, 3000);
  };

  const segments = simulatorRef.current.getSegments();
  const usage = simulatorRef.current.getMemoryUsage();

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Segmentation Configuration</h2>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Total Memory Size
          </label>
          <input
            type="number"
            min="64"
            max="4096"
            value={memorySize}
            onChange={(e) => {
              setMemorySize(parseInt(e.target.value));
              resetSimulator();
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Segment Name
            </label>
            <input
              type="text"
              value={segmentName}
              onChange={(e) => setSegmentName(e.target.value)}
              placeholder="e.g., Code, Data, Stack"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Segment Size
            </label>
            <input
              type="number"
              min="1"
              value={segmentSize}
              onChange={(e) => setSegmentSize(parseInt(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div className="flex items-end">
            <button
              onClick={handleAllocate}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Allocate
            </button>
          </div>
        </div>

        <div className="border-t pt-4 mt-4">
          <h3 className="text-lg font-semibold text-gray-800 mb-3">Access Segment</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Segment ID
              </label>
              <input
                type="text"
                value={accessSegmentId}
                onChange={(e) => setAccessSegmentId(e.target.value)}
                placeholder="Segment ID"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Offset
              </label>
              <input
                type="number"
                min="0"
                value={accessOffset}
                onChange={(e) => setAccessOffset(parseInt(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="flex items-end gap-2">
              <button
                onClick={handleAccess}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
              >
                <Search className="w-4 h-4" />
                Access
              </button>
              <button
                onClick={resetSimulator}
                className="flex items-center justify-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {message && (
          <div className={`mt-4 p-3 rounded-md ${
            message.includes('Error')
              ? 'bg-red-100 border border-red-300 text-red-700'
              : 'bg-green-100 border border-green-300 text-green-700'
          }`}>
            {message}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow-md p-4 border-2 border-blue-200">
          <div className="text-sm font-medium text-gray-600 mb-1">Total Memory</div>
          <div className="text-2xl font-bold text-blue-700">{usage.total}</div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4 border-2 border-green-200">
          <div className="text-sm font-medium text-gray-600 mb-1">Used Memory</div>
          <div className="text-2xl font-bold text-green-700">{usage.used}</div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4 border-2 border-gray-200">
          <div className="text-sm font-medium text-gray-600 mb-1">Free Memory</div>
          <div className="text-2xl font-bold text-gray-700">{usage.free}</div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4 border-2 border-slate-200">
          <div className="text-sm font-medium text-gray-600 mb-1">Utilization</div>
          <div className="text-2xl font-bold text-slate-700">{usage.utilization.toFixed(1)}%</div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-4">Memory Visualization</h3>
        <SegmentVisualizer
          segments={segments}
          memorySize={memorySize}
          highlightedSegmentId={highlightedSegmentId}
        />
      </div>

      {segments.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Segment Table</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Base</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Limit</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Range</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {segments.map(segment => (
                  <tr key={segment.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{segment.id}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{segment.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{segment.base}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{segment.limit}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {segment.base}-{segment.base + segment.limit - 1}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <button
                        onClick={() => handleDeallocate(segment.id)}
                        className="flex items-center gap-1 px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
                      >
                        <Trash2 className="w-3 h-3" />
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
