
export interface Chapter {
  title: string;
  content: string;
}

export interface Book {
  title:string;
  chapters: Chapter[];
}
