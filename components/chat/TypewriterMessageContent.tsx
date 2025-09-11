'use client';

import React, { useState, useEffect } from 'react';
import { Copy, Check } from 'lucide-react';
import toast from 'react-hot-toast';

interface TypewriterMessageContentProps {
  content: string;
  role: 'user' | 'assistant';
  speed?: number;
}

export const TypewriterMessageContent: React.FC<TypewriterMessageContentProps> = ({ 
  content, 
  role,
  speed = 10 
}) => {
  const [displayedContent, setDisplayedContent] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  useEffect(() => {
    if (role === 'user') {
      setDisplayedContent(content);
      setIsComplete(true);
      return;
    }

    if (currentIndex < content.length) {
      const timeout = setTimeout(() => {
        // Add multiple characters at once for faster rendering
        const charsToAdd = Math.min(3, content.length - currentIndex);
        setDisplayedContent(prev => prev + content.slice(currentIndex, currentIndex + charsToAdd));
        setCurrentIndex(prev => prev + charsToAdd);
      }, speed);

      return () => clearTimeout(timeout);
    } else {
      setIsComplete(true);
    }
  }, [currentIndex, content, speed, role]);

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
      const lines = part.content.split('\n');
      return (
        <div key={index} className="whitespace-pre-wrap">
          {lines.map((line: string, i: number) => (
            <React.Fragment key={i}>
              {line}
              {i < lines.length - 1 && <br />}
            </React.Fragment>
          ))}
        </div>
      );
    }

    if (part.type === 'code' && isComplete) {
      return (
        <div key={index} className="my-3 animate-fadeIn">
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
              <code className={`text-sm text-green-400 font-mono language-${part.language}`}>
                {part.content}
              </code>
            </pre>
          </div>
        </div>
      );
    }

    return null;
  };

  const parts = parseContent(displayedContent);

  return (
    <div className={`text-sm ${role === 'user' ? 'text-white' : 'text-gray-800'}`}>
      {parts.map((part, index) => renderPart(part, index))}
      {!isComplete && role === 'assistant' && (
        <span className="inline-block w-1 h-4 bg-gray-400 ml-0.5 animate-pulse" />
      )}
    </div>
  );
};