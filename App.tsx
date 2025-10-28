
import React, { useState, useCallback } from 'react';
import type { Book, Chapter } from './types';
import { generateBookOutline, generateChapterContent } from './services/geminiService';
import BookInputForm from './components/BookInputForm';
import BookDisplay from './components/BookDisplay';

const App: React.FC = () => {
  const [topic, setTopic] = useState<string>('');
  const [book, setBook] = useState<Book | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleReset = () => {
    setBook(null);
    setTopic('');
    setIsLoading(false);
    setLoadingMessage('');
    setError(null);
  }

  const handleGenerateBook = useCallback(async (newTopic: string) => {
    if (isLoading) return;

    handleReset();
    setTopic(newTopic);
    setIsLoading(true);
    setError(null);

    try {
      setLoadingMessage("Dreaming up a title and chapter outline...");
      const outline = await generateBookOutline(newTopic);

      const initialBook: Book = {
        title: outline.title,
        chapters: outline.chapters.map(title => ({ title, content: '' })),
      };
      setBook(initialBook);

      for (let i = 0; i < outline.chapters.length; i++) {
        const chapterTitle = outline.chapters[i];
        setLoadingMessage(`Writing Chapter ${i + 1}: ${chapterTitle}`);
        
        const content = await generateChapterContent(outline.title, chapterTitle, newTopic);
        
        const newChapter: Chapter = { title: chapterTitle, content };

        setBook(prevBook => {
          if (!prevBook) return null;
          const newChapters = [...prevBook.chapters];
          newChapters[i] = newChapter;
          return { ...prevBook, chapters: newChapters };
        });
      }
      
      setLoadingMessage("Your masterpiece is complete!");

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      console.error(err);
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading]);

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 sm:p-8 font-sans">
      <div className="container mx-auto">
        <header className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-500">
            AI Book Weaver
          </h1>
          <p className="mt-4 text-lg text-gray-400 max-w-3xl mx-auto">
            From a single thread of an idea, we weave an entire literary tapestry. What story shall we write today?
          </p>
        </header>

        <main>
          {!book && !error && (
            <div className="flex flex-col items-center">
              <BookInputForm onSubmit={handleGenerateBook} isLoading={isLoading} />
              {isLoading && <p className="mt-4 text-indigo-300 animate-pulse">{loadingMessage}</p>}
            </div>
          )}

          {error && (
             <div className="my-6 max-w-2xl mx-auto bg-red-900/50 border border-red-700 text-red-300 p-4 rounded-lg text-center">
                <p className="font-bold text-lg mb-2">An Error Occurred</p>
                <p>{error}</p>
                <button 
                  onClick={handleReset}
                  className="mt-4 bg-red-700 hover:bg-red-600 px-4 py-2 rounded-lg font-semibold transition-colors">
                  Try Again
                </button>
             </div>
          )}

          {book && (
            <div className="flex flex-col items-center">
               {isLoading && (
                 <div className="mb-8 p-4 bg-gray-800/30 rounded-lg shadow-lg w-full max-w-4xl text-center border border-indigo-900">
                   <p className="text-indigo-300 animate-pulse text-lg">{loadingMessage}</p>
                 </div>
               )}
              <BookDisplay book={book} />
              {!isLoading && !error && (
                 <button 
                 onClick={handleReset}
                 className="mt-8 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-lg transition duration-300">
                 Write Another Book
               </button>
              )}
            </div>
          )}
        </main>

        <footer className="text-center mt-16 text-gray-600 text-sm">
            <p>Powered by Gemini. Crafted with code.</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
