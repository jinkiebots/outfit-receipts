import {
  format,
  startOfWeek,
  endOfWeek,
  parseISO,
} from "date-fns";
import { Receipt, GroupedReceipts, TimeGrouping } from "./types";

export function groupReceiptsByTime(
  receipts: Receipt[],
  grouping: TimeGrouping
): GroupedReceipts[] {
  if (grouping === "all") {
    return [{ label: "All Receipts", receipts }];
  }

  const groups = new Map<string, Receipt[]>();

  receipts.forEach((receipt) => {
    const date = parseISO(receipt.outfit_date);
    let key: string;

    switch (grouping) {
      case "day":
        key = format(date, "EEEE, MMMM d, yyyy");
        break;
      case "week": {
        const weekStart = startOfWeek(date, { weekStartsOn: 0 });
        const weekEnd = endOfWeek(date, { weekStartsOn: 0 });
        key = `Week of ${format(weekStart, "MMM d")} - ${format(weekEnd, "MMM d, yyyy")}`;
        break;
      }
      case "month":
        key = format(date, "MMMM yyyy");
        break;
      default:
        key = "All";
    }

    if (!groups.has(key)) {
      groups.set(key, []);
    }
    groups.get(key)!.push(receipt);
  });

  return Array.from(groups.entries()).map(([label, receipts]) => ({
    label,
    receipts,
  }));
}

export function formatPrice(price: number): string {
  return `$${price.toFixed(2)}`;
}

export function formatDate(dateStr: string): string {
  return format(parseISO(dateStr), "MM/dd/yyyy");
}

export function formatTime(dateStr: string): string {
  return format(new Date(dateStr), "hh:mm a");
}

export function generateBarcode(): string[] {
  const bars: string[] = [];
  for (let i = 0; i < 40; i++) {
    bars.push(Math.random() > 0.5 ? "thick" : "thin");
  }
  return bars;
}
