
import React from 'react';
import type { Book } from '../types';

interface BookDisplayProps {
  book: Book;
}

const parseMarkdownToJsx = (text: string): React.ReactNode[] => {
    if (!text) return [];

    return text
        .split('\n')
        .map((line, index) => {
            if (line.trim() === '') return <div key={index} className="h-4"></div>;

            // Headings
            if (line.startsWith('### ')) {
                return <h3 key={index} className="text-xl font-bold mt-6 mb-3 text-indigo-300 font-sans">{line.substring(4)}</h3>;
            }
            if (line.startsWith('## ')) {
                return <h2 key={index} className="text-2xl font-bold mt-8 mb-4 text-indigo-300 font-sans">{line.substring(3)}</h2>;
            }

            const parts = line.split(/(\*\*.*?\*\*|\*.*?\*)/g);
            const styledLine = parts.map((part, i) => {
                if (part.startsWith('**') && part.endsWith('**')) {
                    return <strong key={i} className="text-white">{part.slice(2, -2)}</strong>;
                }
                if (part.startsWith('*') && part.endsWith('*')) {
                    return <em key={i} className="text-indigo-200">{part.slice(1, -1)}</em>;
                }
                return part;
            });
            
            return <p key={index} className="mb-4">{styledLine}</p>;
        });
};


const BookDisplay: React.FC<BookDisplayProps> = ({ book }) => {
  return (
    <div className="w-full max-w-4xl mx-auto bg-gray-800/50 p-6 sm:p-10 rounded-lg shadow-2xl font-serif text-gray-300 leading-relaxed">
      <h1 className="text-4xl sm:text-5xl font-extrabold text-center mb-4 text-white font-sans">{book.title}</h1>
      <hr className="border-gray-600 my-8" />
      
      {book.chapters.map((chapter, index) => (
        <div key={index} className="mb-12">
          <h2 className="text-3xl font-bold text-center mb-6 text-indigo-400 font-sans">
            Chapter {index + 1}: {chapter.title}
          </h2>
          {chapter.content ? (
            <div className="text-lg">
               {parseMarkdownToJsx(chapter.content)}
            </div>
          ) : (
            <div className="flex items-center justify-center text-gray-500">
              <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>Writing...</span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default BookDisplay;
