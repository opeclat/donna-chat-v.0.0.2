'use client';

import React from 'react';

type MarkdownProps = {
  content: string;
};

export function Markdown({ content }: MarkdownProps) {
  const renderContent = () => {
    if (!content) return null;

    const lines = content.split('\n');
    const elements = [];
    let listItems: string[] = [];

    const flushList = () => {
      if (listItems.length > 0) {
        elements.push(
          <ul key={`ul-${elements.length}`} className="list-disc list-inside space-y-1 my-2">
            {listItems.map((item, index) => (
              <li key={`li-${index}`} dangerouslySetInnerHTML={{ __html: formatLine(item) }} />
            ))}
          </ul>
        );
        listItems = [];
      }
    };

    const formatLine = (line: string) => {
      return line
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/^\s*[-*]\s*/, '');
    };
    
    for (const line of lines) {
      if (line.trim().startsWith('* ') || line.trim().startsWith('- ')) {
        listItems.push(line);
      } else {
        flushList();
        elements.push(<p key={`p-${elements.length}`} className="whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: formatLine(line) }} />);
      }
    }
    flushList();

    return elements;
  };

  return <div className="prose prose-invert text-foreground max-w-none">{renderContent()}</div>;
}
