import { useState } from 'react';
import { PagingSimulator } from './components/PagingSimulator';
import { SegmentationSimulator } from './components/SegmentationSimulator';
import { VirtualMemorySimulator } from './components/VirtualMemorySimulator';
import { Cpu, Layers, HardDrive } from 'lucide-react';

type SimulatorMode = 'paging' | 'segmentation' | 'virtual';

function App() {
  const [mode, setMode] = useState<SimulatorMode>('paging');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-3 mb-2">
            <Cpu className="w-8 h-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900">
              Memory Management Visualizer
            </h1>
          </div>
          <p className="text-gray-600">
            Simulate and visualize memory management techniques including paging, segmentation, and virtual memory
          </p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Select Simulation Mode</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={() => setMode('paging')}
              className={`flex flex-col items-center gap-3 p-6 rounded-lg border-2 transition-all ${
                mode === 'paging'
                  ? 'border-blue-500 bg-blue-50 shadow-md'
                  : 'border-gray-200 hover:border-blue-300 hover:bg-blue-50'
              }`}
            >
              <Layers className="w-10 h-10 text-blue-600" />
              <div className="text-center">
                <div className="font-bold text-lg text-gray-900">Paging</div>
                <div className="text-sm text-gray-600 mt-1">
                  Fixed-size page frames with FIFO and LRU algorithms
                </div>
              </div>
            </button>

            <button
              onClick={() => setMode('segmentation')}
              className={`flex flex-col items-center gap-3 p-6 rounded-lg border-2 transition-all ${
                mode === 'segmentation'
                  ? 'border-blue-500 bg-blue-50 shadow-md'
                  : 'border-gray-200 hover:border-blue-300 hover:bg-blue-50'
              }`}
            >
              <HardDrive className="w-10 h-10 text-blue-600" />
              <div className="text-center">
                <div className="font-bold text-lg text-gray-900">Segmentation</div>
                <div className="text-sm text-gray-600 mt-1">
                  Variable-size memory segments with dynamic allocation
                </div>
              </div>
            </button>

            <button
              onClick={() => setMode('virtual')}
              className={`flex flex-col items-center gap-3 p-6 rounded-lg border-2 transition-all ${
                mode === 'virtual'
                  ? 'border-blue-500 bg-blue-50 shadow-md'
                  : 'border-gray-200 hover:border-blue-300 hover:bg-blue-50'
              }`}
            >
              <Cpu className="w-10 h-10 text-blue-600" />
              <div className="text-center">
                <div className="font-bold text-lg text-gray-900">Virtual Memory</div>
                <div className="text-sm text-gray-600 mt-1">
                  Virtual to physical address mapping simulation
                </div>
              </div>
            </button>
          </div>
        </div>

        {mode === 'paging' && <PagingSimulator />}
        {mode === 'segmentation' && <SegmentationSimulator />}
        {mode === 'virtual' && <VirtualMemorySimulator />}
      </main>

      <footer className="bg-white border-t border-gray-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-gray-600 text-sm">
            Built for educational purposes to visualize operating system memory management concepts
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
