"use client";

import { Plus, Trash2 } from "lucide-react";

interface FormItem {
  description: string;
  price: number;
}

interface ItemFormProps {
  items: FormItem[];
  onChange: (items: FormItem[]) => void;
}

export function ItemForm({ items, onChange }: ItemFormProps) {
  const addItem = () => {
    onChange([...items, { description: "", price: 0 }]);
  };

  const removeItem = (index: number) => {
    onChange(items.filter((_, i) => i !== index));
  };

  const updateItem = (index: number, field: keyof FormItem, value: string | number) => {
    const updated = items.map((item, i) => {
      if (i !== index) return item;
      return { ...item, [field]: value };
    });
    onChange(updated);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-foreground/70">
          Clothing Items
        </label>
        <button
          type="button"
          onClick={addItem}
          className="flex items-center gap-1 text-xs font-medium text-foreground/60 hover:text-foreground transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Item
        </button>
      </div>
      {items.length === 0 && (
        <p className="text-xs text-foreground/40 py-4 text-center">
          No items yet. Click &quot;Add Item&quot; to start.
        </p>
      )}
      {items.map((item, index) => (
        <div key={index} className="flex gap-2 items-start">
          <input
            type="text"
            placeholder="Item name (e.g., Sugar Tank)"
            value={item.description}
            onChange={(e) => updateItem(index, "description", e.target.value)}
            className="flex-1 px-3 py-2 text-sm border border-black/10 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-black/10 placeholder:text-foreground/30"
          />
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-foreground/40">
              $
            </span>
            <input
              type="number"
              min="0"
              step="0.01"
              placeholder="0.00"
              value={item.price || ""}
              onChange={(e) =>
                updateItem(index, "price", parseFloat(e.target.value) || 0)
              }
              className="w-24 pl-6 pr-3 py-2 text-sm border border-black/10 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-black/10 placeholder:text-foreground/30"
            />
          </div>
          <button
            type="button"
            onClick={() => removeItem(index)}
            className="p-2 text-foreground/30 hover:text-red-500 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
