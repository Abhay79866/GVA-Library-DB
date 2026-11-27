'use client';

import React, { useState } from 'react';
import { AlertCircle, Check, Copy, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';

interface FirestoreAccessAlertProps {
  message: string | null;
}

export function FirestoreAccessAlert({ message }: FirestoreAccessAlertProps) {
  const [copying, setCopying] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!message) return null;

  const isPermissionError =
    message.toLowerCase().includes('permission') ||
    message.toLowerCase().includes('rules');

  const handleCopyRules = async () => {
    setCopying(true);
    try {
      const res = await fetch('/api/firestore-rules');
      if (!res.ok) {
        throw new Error('Could not load firestore.rules');
      }
      const rulesText = await res.text();
      await navigator.clipboard.writeText(rulesText);
      setCopied(true);
      toast.success('Copied firestore.rules — paste into Firebase Console and click Publish');
      setTimeout(() => setCopied(false), 4000);
    } catch {
      toast.error('Unable to copy rules automatically. Please open firestore.rules in the project.');
    } finally {
      setCopying(false);
    }
  };

  return (
    <div
      role="alert"
      className="bg-[#F4EFEA] border border-[#C25E5E] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="size-4 shrink-0 mt-0.5 text-[#C25E5E]" />
        <div className="space-y-1">
          <p className="font-medium text-[#2C2A29]">{message}</p>
          {isPermissionError && (
            <p className="text-xs text-[#6E6762] leading-relaxed">
              In Firebase Console for <span className="font-medium text-[#2C2A29]">gva-library-db</span>,
              open <span className="font-medium text-[#2C2A29]">Firestore Database → Rules</span>,
              paste the workspace rules, and click <span className="font-medium text-[#2C2A29]">Publish</span>.
            </p>
          )}
        </div>
      </div>

      {isPermissionError && (
        <div className="flex flex-wrap items-center gap-2 shrink-0 pl-7 sm:pl-0">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={copying}
            onClick={() => void handleCopyRules()}
            className="h-8 px-3 text-xs border-[#DDD4CA] bg-[#FDFBF7] text-[#2C2A29] hover:bg-[#EAE2D9] cursor-pointer whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="size-3.5 mr-1.5 text-[#597752]" />
                Copied Rules
              </>
            ) : (
              <>
                <Copy className="size-3.5 mr-1.5 text-[#D96B4F]" />
                {copying ? 'Copying...' : 'Copy Firestore Rules'}
              </>
            )}
          </Button>
          <a
            href="https://console.firebase.google.com/project/gva-library-db/firestore/rules"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center h-8 px-3 rounded-md bg-[#D96B4F] hover:bg-[#C4583D] text-white text-xs font-medium whitespace-nowrap"
          >
            Open Firebase Rules
            <ExternalLink className="size-3 ml-1.5" />
          </a>
        </div>
      )}
    </div>
  );
}
