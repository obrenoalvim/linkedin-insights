import { configure, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import * as XLSX from 'xlsx';
import { toast } from 'sonner';
import { Dashboard } from './dashboard';
import { parseLinkedInExport } from '../lib/linkedin-export';

configure({ asyncUtilTimeout: 15_000 });
vi.setConfig({ testTimeout: 40_000 });

vi.mock('sonner', () => ({ toast: { error: vi.fn() } }));

vi.mock('../lib/linkedin-export', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../lib/linkedin-export')>();
  return { ...actual, parseLinkedInExport: vi.fn(actual.parseLinkedInExport) };
});

const VALID_SHEETS = [
  [['Discovery'], ['Impressions', 1], ['Members reached', 1]],
  [
    ['Date', 'Impressions', 'Engagements'],
    ['24/07/2025', 1, 1],
  ],
  [['Top posts'], [], ['h']],
  [['Total followers', 1], [], ['h']],
  [['h']],
];

function xlsxFile(name: string, sheets: unknown[][][]) {
  const wb = XLSX.utils.book_new();
  sheets.forEach((rows, i) => {
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), `Aba${i + 1}`);
  });
  return new File([XLSX.write(wb, { type: 'array', bookType: 'xlsx' })], name);
}

function pickFile(file: File) {
  fireEvent.change(document.querySelector('input[type="file"]')!, { target: { files: [file] } });
}

beforeAll(() => {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  window.matchMedia = vi
    .fn()
    .mockReturnValue({ matches: false, addEventListener() {}, removeEventListener() {} });
});

beforeEach(() => {
  vi.clearAllMocks();
});

describe('Dashboard', () => {
  it('rejects a file that is not .xlsx without parsing it', async () => {
    render(<Dashboard />);
    pickFile(new File(['a,b'], 'dados.csv', { type: 'text/csv' }));

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith('Envie um arquivo .xlsx exportado do LinkedIn.'),
    );
    expect(parseLinkedInExport).not.toHaveBeenCalled();
  });

  it('shows the overview for a valid export', async () => {
    render(<Dashboard />);
    pickFile(xlsxFile('export.xlsx', VALID_SHEETS));

    expect(await screen.findByText('Visão geral do período')).toBeInTheDocument();
    expect(parseLinkedInExport).toHaveBeenCalledTimes(1);
  });

  it('shows the parser message and accepts a new file afterwards', async () => {
    render(<Dashboard />);
    pickFile(xlsxFile('errado.xlsx', [VALID_SHEETS[0]]));

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(expect.stringContaining('5 abas')),
    );
    expect(screen.getByRole('button', { name: 'Selecionar arquivo' })).toBeEnabled();

    pickFile(xlsxFile('export.xlsx', VALID_SHEETS));
    expect(await screen.findByText('Visão geral do período')).toBeInTheDocument();
  });
});
