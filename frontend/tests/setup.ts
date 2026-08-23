import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Mock Lace wallet
(global as any).window = {
  lace: {
    enable: vi.fn().mockResolvedValue(['addr_test1234567890']),
    getNetworkId: vi.fn().mockResolvedValue(0),
    getBalance: vi.fn().mockResolvedValue(BigInt(1000000)),
    getAccounts: vi.fn().mockResolvedValue(['addr_test1234567890'])
  }
};
