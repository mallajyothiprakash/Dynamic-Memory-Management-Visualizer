import { useState, useRef } from 'react';
import { PageReplacementSimulator } from '../utils/pageReplacement';
import { PageReplacementAlgorithm } from '../types/memory';
import { MemoryFrame } from './MemoryFrame';
import { StatsPanel } from './StatsPanel';
import { Play, RotateCcw, Plus, Info } from 'lucide-react';

export function VirtualMemorySimulator() {
  const [frameCount, setFrameCount] = useState(4);
  const [virtualPages, setVirtualPages] = useState(8);
  const [algorithm, setAlgorithm] = useState<PageReplacementAlgorithm>('LRU');
  const [pageSequence, setPageSequence] = useState('0,1,2,3,0,1,4,0,1,2,3,4');
  const [currentStep, setCurrentStep] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [highlightedFrame, setHighlightedFrame] = useState<number | null>(null);
  const [showInfo, setShowInfo] = useState(true);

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
      {showInfo && (
        <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-6 relative">
          <button
            onClick={() => setShowInfo(false)}
            className="absolute top-4 right-4 text-blue-600 hover:text-blue-800"
          >
            ×
          </button>
          <div className="flex items-start gap-3">
            <Info className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
            <div>
              <h3 className="text-lg font-bold text-blue-900 mb-2">Virtual Memory Simulation</h3>
              <p className="text-sm text-blue-800">
                Virtual memory allows programs to use more memory than physically available by swapping pages
                between RAM and disk. This simulator demonstrates how virtual pages are mapped to physical frames
                and how page replacement algorithms handle page faults when physical memory is full.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Virtual Memory Configuration</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Physical Frames (RAM)
            </label>
            <input
              type="number"
              min="2"
              max="8"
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
              Virtual Pages
            </label>
            <input
              type="number"
              min="4"
              max="16"
              value={virtualPages}
              onChange={(e) => setVirtualPages(parseInt(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Page Replacement Algorithm
            </label>
            <select
              value={algorithm}
              onChange={(e) => {
                setAlgorithm(e.target.value as PageReplacementAlgorithm);
                resetSimulator();
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="FIFO">FIFO</option>
              <option value="LRU">LRU</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Virtual Page Access Sequence
          </label>
          <input
            type="text"
            value={pageSequence}
            onChange={(e) => {
              setPageSequence(e.target.value);
              resetSimulator();
            }}
            placeholder="e.g., 0,1,2,3,0,1,4"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <p className="text-xs text-gray-500 mt-1">
            Step {currentStep} / {pages.length} | Virtual address space: 0-{virtualPages - 1}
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
          <button
            onClick={resetSimulator}
            className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
        </div>
      </div>

      <StatsPanel stats={stats} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Physical Memory (RAM)</h3>
          <div className="grid grid-cols-2 gap-4">
            {frames.map(frame => (
              <MemoryFrame
                key={frame.id}
                frame={frame}
                highlighted={frame.id === highlightedFrame}
              />
            ))}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Virtual Address Space</h3>
          <div className="grid grid-cols-4 gap-2">
            {Array.from({ length: virtualPages }, (_, i) => {
              const frameWithPage = frames.find(f => f.pageId === i);
              const isInMemory = frameWithPage !== undefined;

              return (
                <div
                  key={i}
                  className={`border-2 rounded p-2 text-center text-sm ${
                    isInMemory
                      ? 'border-green-500 bg-green-50 font-semibold'
                      : 'border-gray-300 bg-gray-50 text-gray-500'
                  }`}
                >
                  <div>VP {i}</div>
                  {isInMemory && (
                    <div className="text-xs text-green-700">→ F{frameWithPage.id}</div>
                  )}
                </div>
              );
            })}
          </div>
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
                VP {page}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
