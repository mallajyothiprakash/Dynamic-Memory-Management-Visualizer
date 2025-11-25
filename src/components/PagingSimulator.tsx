import { useState, useRef } from 'react';
import { PageReplacementSimulator } from '../utils/pageReplacement';
import { PageReplacementAlgorithm } from '../types/memory';
import { MemoryFrame } from './MemoryFrame';
import { StatsPanel } from './StatsPanel';
import { Play, RotateCcw, Plus } from 'lucide-react';

export function PagingSimulator() {
  const [frameCount, setFrameCount] = useState(3);
  const [algorithm, setAlgorithm] = useState<PageReplacementAlgorithm>('FIFO');
  const [pageSequence, setPageSequence] = useState('1,2,3,4,1,2,5,1,2,3,4,5');
  const [currentStep, setCurrentStep] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [highlightedFrame, setHighlightedFrame] = useState<number | null>(null);

  const simulatorRef = useRef<PageReplacementSimulator>(
    new PageReplacementSimulator(frameCount)
  );

  const resetSimulator = () => {
    simulatorRef.current = new PageReplacementSimulator(frameCount);
    setCurrentStep(0);
    setIsRunning(false);
    setHighlightedFrame(null);
  };

  const stepForward = () => {
    const pages = pageSequence.split(',').map(p => parseInt(p.trim())).filter(p => !isNaN(p));
    if (currentStep >= pages.length) return;

    const pageId = pages[currentStep];
    simulatorRef.current.accessPage(pageId, algorithm);

    const frames = simulatorRef.current.getFrames();
    const frameWithPage = frames.find(f => f.pageId === pageId);
    if (frameWithPage) {
      setHighlightedFrame(frameWithPage.id);
      setTimeout(() => setHighlightedFrame(null), 1000);
    }

    setCurrentStep(prev => prev + 1);
  };

  const runSimulation = async () => {
    setIsRunning(true);
    const pages = pageSequence.split(',').map(p => parseInt(p.trim())).filter(p => !isNaN(p));

    for (let i = currentStep; i < pages.length; i++) {
      const pageId = pages[i];
      simulatorRef.current.accessPage(pageId, algorithm);

      const frames = simulatorRef.current.getFrames();
      const frameWithPage = frames.find(f => f.pageId === pageId);
      if (frameWithPage) {
        setHighlightedFrame(frameWithPage.id);
      }

      setCurrentStep(i + 1);
      await new Promise(resolve => setTimeout(resolve, 800));
      setHighlightedFrame(null);
    }

    setIsRunning(false);
  };

  const frames = simulatorRef.current.getFrames();
  const stats = simulatorRef.current.getStats();
  const pages = pageSequence.split(',').map(p => parseInt(p.trim())).filter(p => !isNaN(p));
  const hasMoreSteps = currentStep < pages.length;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Paging Configuration</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Number of Frames
            </label>
            <input
              type="number"
              min="1"
              max="10"
              value={frameCount}
              onChange={(e) => {
                setFrameCount(parseInt(e.target.value));
                resetSimulator();
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Replacement Algorithm
            </label>
            <select
              value={algorithm}
              onChange={(e) => {
                setAlgorithm(e.target.value as PageReplacementAlgorithm);
                resetSimulator();
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="FIFO">FIFO (First In First Out)</option>
              <option value="LRU">LRU (Least Recently Used)</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={resetSimulator}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Page Reference Sequence (comma-separated)
          </label>
          <input
            type="text"
            value={pageSequence}
            onChange={(e) => {
              setPageSequence(e.target.value);
              resetSimulator();
            }}
            placeholder="e.g., 1,2,3,4,1,2,5"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <p className="text-xs text-gray-500 mt-1">
            Current step: {currentStep} / {pages.length}
          </p>
        </div>

        <div className="flex gap-3 mt-4">
          <button
            onClick={stepForward}
            disabled={!hasMoreSteps || isRunning}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            <Plus className="w-4 h-4" />
            Step Forward
          </button>
          <button
            onClick={runSimulation}
            disabled={!hasMoreSteps || isRunning}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            <Play className="w-4 h-4" />
            Run Simulation
          </button>
        </div>
      </div>

      <StatsPanel stats={stats} />

      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-4">Memory Frames</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {frames.map(frame => (
            <MemoryFrame
              key={frame.id}
              frame={frame}
              highlighted={frame.id === highlightedFrame}
            />
          ))}
        </div>
      </div>

      {currentStep > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Access History</h3>
          <div className="flex flex-wrap gap-2">
            {pages.slice(0, currentStep).map((page, idx) => (
              <div
                key={idx}
                className={`px-3 py-2 rounded-md font-semibold ${
                  idx === currentStep - 1
                    ? 'bg-green-200 border-2 border-green-500'
                    : 'bg-gray-100 border border-gray-300'
                }`}
              >
                {page}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
