'use client';

import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import toast from 'react-hot-toast';

interface MessageContentProps {
  content: string;
  role: 'user' | 'assistant';
}

export const MessageContent: React.FC<MessageContentProps> = ({ content, role }) => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const copyToClipboard = (code: string, index: number) => {
    navigator.clipboard.writeText(code);
    setCopiedIndex(index);
    toast.success('Code copied to clipboard!');
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  // Parse content for code blocks
  const parseContent = (text: string) => {
    const parts = [];
    const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
    let lastIndex = 0;
    let match;
    let codeBlockIndex = 0;

    while ((match = codeBlockRegex.exec(text)) !== null) {
      // Add text before code block
      if (match.index > lastIndex) {
        parts.push({
          type: 'text',
          content: text.slice(lastIndex, match.index)
        });
      }

      // Add code block
      parts.push({
        type: 'code',
        language: match[1] || 'plaintext',
        content: match[2].trim(),
        index: codeBlockIndex++
      });

      lastIndex = match.index + match[0].length;
    }

    // Add remaining text
    if (lastIndex < text.length) {
      parts.push({
        type: 'text',
        content: text.slice(lastIndex)
      });
    }

    return parts.length > 0 ? parts : [{ type: 'text', content: text }];
  };

  const renderPart = (part: any, index: number) => {
    if (part.type === 'text') {
      return (
        <div key={index} className="whitespace-pre-wrap">
          {part.content.split('\n').map((line: string, i: number) => (
            <React.Fragment key={i}>
              {line}
              {i < part.content.split('\n').length - 1 && <br />}
            </React.Fragment>
          ))}
        </div>
      );
    }

    if (part.type === 'code') {
      return (
        <div key={index} className="my-3">
          <div className="bg-gray-900 rounded-lg overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2 bg-gray-800 border-b border-gray-700">
              <span className="text-xs text-gray-400 font-mono">{part.language}</span>
              <button
                onClick={() => copyToClipboard(part.content, part.index)}
                className="flex items-center gap-1 px-2 py-1 text-xs text-gray-400 hover:text-white transition-colors"
              >
                {copiedIndex === part.index ? (
                  <>
                    <Check className="w-3 h-3" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    Copy
                  </>
                )}
              </button>
            </div>
            <pre className="p-4 overflow-x-auto">
              <code className={`text-sm language-${part.language}`}>
                {part.content}
              </code>
            </pre>
          </div>
        </div>
      );
    }

    return null;
  };

  const parts = parseContent(content);

  return (
    <div className={`text-sm ${role === 'user' ? 'text-white' : 'text-gray-800'}`}>
      {parts.map((part, index) => renderPart(part, index))}
    </div>
  );
};