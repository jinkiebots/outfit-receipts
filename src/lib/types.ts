export interface ReceiptItem {
  id: string;
  receipt_id: string;
  description: string;
  price: number;
  sort_order: number;
}

export interface Receipt {
  id: string;
  created_at: string;
  outfit_date: string;
  image_url: string;
  header_text: string;
  tagline: string;
  total: number;
  notes: string | null;
  items?: ReceiptItem[];
}

export interface ReceiptWithItems extends Receipt {
  items: ReceiptItem[];
}

export interface ReceiptFormData {
  outfit_date: string;
  header_text: string;
  tagline: string;
  notes: string;
  items: { description: string; price: number }[];
  image: File | null;
}

export type TimeGrouping = "all" | "day" | "week" | "month";

export interface GroupedReceipts {
  label: string;
  receipts: Receipt[];
}
