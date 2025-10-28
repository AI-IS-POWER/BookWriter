
import { GoogleGenAI, Type } from "@google/genai";

// Assume process.env.API_KEY is available in the environment
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

export interface BookOutline {
  title: string;
  chapters: string[];
}

export const generateBookOutline = async (topic: string): Promise<BookOutline> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate a compelling book title and a list of chapter titles for a book about: "${topic}". Provide at least 5 chapters.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: {
              type: Type.STRING,
              description: "The title of the book.",
            },
            chapters: {
              type: Type.ARRAY,
              description: "An array of chapter titles.",
              items: {
                type: Type.STRING,
              },
            },
          },
          required: ["title", "chapters"],
        },
      },
    });
    
    const jsonString = response.text;
    const parsed = JSON.parse(jsonString);
    if (!parsed.title || !Array.isArray(parsed.chapters) || parsed.chapters.length === 0) {
      throw new Error("Invalid outline format received from AI.");
    }
    return parsed as BookOutline;

  } catch (error) {
    console.error("Error generating book outline:", error);
    throw new Error("Failed to generate the book's outline. The model may be unavailable or the topic too complex.");
  }
};

export const generateChapterContent = async (bookTitle: string, chapterTitle: string, topic: string): Promise<string> => {
  const prompt = `
    You are a world-class author. Your task is to write a chapter for a book.
    
    Book Topic: "${topic}"
    Book Title: "${bookTitle}"
    Chapter to Write: "${chapterTitle}"

    Instructions:
    1.  Write a comprehensive, engaging, and well-structured chapter.
    2.  The content should be detailed, insightful, and flow logically.
    3.  Use Markdown for formatting (e.g., '## Heading', '**bold**', '*italic*').
    4.  Ensure the chapter is substantial in length, at least 500 words.
    5.  Do not include the chapter title (e.g., 'Chapter 1: ...') in the output, just write the chapter's content itself.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-pro',
      contents: prompt,
       config: {
        temperature: 0.75,
        topP: 0.95,
      }
    });
    
    return response.text;

  } catch (error) {
    console.error(`Error generating content for chapter "${chapterTitle}":`, error);
    throw new Error(`Failed to write chapter: "${chapterTitle}".`);
  }
};
