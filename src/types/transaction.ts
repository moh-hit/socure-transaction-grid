export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  category: string;
}

export type EditableField = "description" | "category";
