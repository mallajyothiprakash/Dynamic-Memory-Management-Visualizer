import { Segment } from '../types/memory';

export class SegmentationSimulator {
  private segments: Segment[] = [];
  private memorySize: number;
  private usedMemory: number = 0;
  private nextSegmentId: number = 0;

  constructor(memorySize: number) {
    this.memorySize = memorySize;
  }

  allocateSegment(name: string, size: number): { success: boolean; segment?: Segment; error?: string } {
    if (size <= 0) {
      return { success: false, error: 'Size must be positive' };
    }

    if (this.usedMemory + size > this.memorySize) {
      return { success: false, error: 'Insufficient memory' };
    }

    const base = this.usedMemory;
    const segment: Segment = {
      id: this.nextSegmentId++,
      name,
      base,
      limit: size,
      data: `Segment ${name}`,
    };

    this.segments.push(segment);
    this.usedMemory += size;

    return { success: true, segment };
  }

  deallocateSegment(segmentId: number): boolean {
    const index = this.segments.findIndex(s => s.id === segmentId);
    if (index === -1) return false;

    const segment = this.segments[index];
    this.usedMemory -= segment.limit;
    this.segments.splice(index, 1);

    this.compactMemory();
    return true;
  }

  private compactMemory(): void {
    let currentBase = 0;
    this.segments.forEach(segment => {
      segment.base = currentBase;
      currentBase += segment.limit;
    });
  }

  accessSegment(segmentId: number, offset: number): { success: boolean; address?: number; error?: string } {
    const segment = this.segments.find(s => s.id === segmentId);
    if (!segment) {
      return { success: false, error: 'Segment not found' };
    }

    if (offset < 0 || offset >= segment.limit) {
      return { success: false, error: 'Segmentation fault: offset out of bounds' };
    }

    const physicalAddress = segment.base + offset;
    return { success: true, address: physicalAddress };
  }

  getSegments(): Segment[] {
    return [...this.segments];
  }

  getMemoryUsage() {
    return {
      total: this.memorySize,
      used: this.usedMemory,
      free: this.memorySize - this.usedMemory,
      utilization: (this.usedMemory / this.memorySize) * 100,
    };
  }

  reset(): void {
    this.segments = [];
    this.usedMemory = 0;
    this.nextSegmentId = 0;
  }
}
