import { useEffect, useState } from 'react';
import { Loading } from './ui';

// O Django envia X-Frame-Options: DENY, então o PDF é baixado como blob
// e exibido a partir de uma URL local, que o navegador permite no iframe.
export function usePdfBlob(url) {
  const [state, setState] = useState({ blobUrl: null, error: null, loading: Boolean(url) });

  useEffect(() => {
    if (!url) return undefined;
    let objectUrl;
    let active = true;
    setState({ blobUrl: null, error: null, loading: true });
    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`Erro ${res.status} ao carregar o PDF.`);
        return res.blob();
      })
      .then((blob) => {
        objectUrl = URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
        if (active) setState({ blobUrl: objectUrl, error: null, loading: false });
      })
      .catch((err) => active && setState({ blobUrl: null, error: err.message, loading: false }));
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [url]);

  return state;
}

export default function PdfViewer({ blobUrl, error, loading, title }) {
  if (loading) return <Loading text="Carregando PDF..." />;
  if (error) return <div className="alert" style={{ margin: 20 }}>{error}</div>;
  return <iframe className="pdf-viewer" src={blobUrl} title={title} />;
}
