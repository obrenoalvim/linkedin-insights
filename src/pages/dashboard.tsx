import { useCallback, useEffect, useState, type ComponentType } from 'react';
import { Header } from '../components/header';
import { FileDrop } from '../components/file-drop';
import type { LinkedInExport } from '../lib/linkedin-export';
import { checkXlsx, readExport, toastReadError } from '../lib/read-export';

type ReportComponent = ComponentType<{ data: LinkedInExport; fileName: string | null }>;

const READER_LOAD_ERROR =
  'Não foi possível carregar o leitor. Confira a conexão e recarregue a página.';

function loadReader() {
  return Promise.all([import('../components/report'), import('../lib/linkedin-export')]);
}

export function Dashboard() {
  const [data, setData] = useState<LinkedInExport | null>(null);
  const [Report, setReport] = useState<ReportComponent | null>(null);
  const [busy, setBusy] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);

  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } })
      .connection;
    if (connection?.saveData) return;
    const preload = () => {
      loadReader().catch(() => {});
    };
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(preload);
    } else {
      setTimeout(preload, 1500);
    }
  }, []);

  const handleFile = useCallback(async (file: File) => {
    setBusy(true);
    try {
      checkXlsx(file);
      const modules = await loadReader().catch(() => null);
      if (!modules) throw new Error(READER_LOAD_ERROR);
      const [report, linkedin] = modules;
      setReport(() => report.default);
      setData(await readExport(file, linkedin.parseLinkedInExport));
      setFileName(file.name);
    } catch (err) {
      toastReadError(err);
    } finally {
      setBusy(false);
    }
  }, []);

  return (
    <div className="min-h-screen">
      <Header hasData={!!data} onReset={() => setData(null)} />

      <main className="mx-auto max-w-6xl px-6 py-10">
        {!data || !Report ? (
          <div className="mx-auto max-w-2xl py-10">
            <FileDrop onFile={handleFile} busy={busy} />
          </div>
        ) : (
          <Report data={data} fileName={fileName} />
        )}
      </main>
    </div>
  );
}
