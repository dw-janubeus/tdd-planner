import React from 'react';
import Markdown from 'react-markdown';
import { usePlanStore } from '../store/usePlanStore';

export const MarkdownRenderer = ({ content }: { content: string }) => {
  const images = usePlanStore((state) => state.images);

  return (
    <Markdown
      components={{
        img: ({ node, src, alt, ...props }) => {
          if (src?.startsWith('image://')) {
            const id = src.replace('image://', '');
            const dataUri = images[id];
            return <img src={dataUri || src} alt={alt} {...props} className="rounded-lg shadow-md my-4 max-w-full" />;
          }
          return <img src={src} alt={alt} {...props} className="rounded-lg shadow-md my-4 max-w-full" />;
        }
      }}
    >
      {content}
    </Markdown>
  );
};
