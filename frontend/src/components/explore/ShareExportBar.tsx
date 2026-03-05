'use client';

import { useState } from 'react';
import { Share2, Download, FileJson, FileSpreadsheet } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import type { AnalysisResult } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8787';

interface ShareExportBarProps {
  analysis: AnalysisResult;
}

export function ShareExportBar({ analysis }: ShareExportBarProps) {
  const [shareStatus, setShareStatus] = useState<'idle' | 'loading' | 'copied' | 'error'>('idle');

  const handleShare = async () => {
    setShareStatus('loading');
    try {
      const res = await fetch(`${API_URL}/api/share`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ analysisId: analysis.id }),
      });

      if (!res.ok) throw new Error('Share failed');

      const data = await res.json();
      const shareUrl = data.url || `${window.location.origin}/explore/${analysis.address}`;
      await navigator.clipboard.writeText(shareUrl);
      setShareStatus('copied');
      setTimeout(() => setShareStatus('idle'), 2500);
    } catch {
      // Fallback: copy the current page URL
      try {
        await navigator.clipboard.writeText(window.location.href);
        setShareStatus('copied');
        setTimeout(() => setShareStatus('idle'), 2500);
      } catch {
        setShareStatus('error');
        setTimeout(() => setShareStatus('idle'), 2500);
      }
    }
  };

  const handleExportJSON = () => {
    const jsonStr = JSON.stringify(analysis, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `solscope-${analysis.address.slice(0, 8)}-analysis.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportCSV = async () => {
    try {
      const res = await fetch(`${API_URL}/api/export/${analysis.address}?format=csv`);
      if (!res.ok) throw new Error('Export failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `solscope-${analysis.address.slice(0, 8)}-analysis.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      // Silently fail or could add toast notification
    }
  };

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <Button
        variant="secondary"
        size="sm"
        onClick={handleShare}
        disabled={shareStatus === 'loading'}
        className="flex items-center gap-1.5"
      >
        <Share2 className="w-3.5 h-3.5" />
        {shareStatus === 'copied' ? 'Link Copied!' : shareStatus === 'loading' ? 'Sharing...' : 'Share'}
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={handleExportJSON}
        className="flex items-center gap-1.5"
      >
        <FileJson className="w-3.5 h-3.5" />
        Export JSON
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={handleExportCSV}
        className="flex items-center gap-1.5"
      >
        <FileSpreadsheet className="w-3.5 h-3.5" />
        Export CSV
      </Button>
    </div>
  );
}
