import { createClient } from "./supabase/client";
import { Receipt, ReceiptWithItems } from "./types";

export async function getReceipts(): Promise<Receipt[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("receipts")
    .select("*, items:receipt_items(*)")
    .order("outfit_date", { ascending: true });

  if (error) {
    console.error("Error fetching receipts:", error);
    return [];
  }

  return data || [];
}

export async function getReceipt(
  id: string
): Promise<ReceiptWithItems | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("receipts")
    .select("*, items:receipt_items(*)")
    .eq("id", id)
    .single();

  if (error) {
    console.error("Error fetching receipt:", error);
    return null;
  }

  return data;
}

export async function createReceipt(formData: FormData): Promise<string | null> {
  const supabase = createClient();

  const image = formData.get("image") as File;
  const outfit_date = formData.get("outfit_date") as string;
  const header_text = formData.get("header_text") as string;
  const tagline = formData.get("tagline") as string;
  const notes = formData.get("notes") as string;
  const itemsJson = formData.get("items") as string;
  const items = JSON.parse(itemsJson) as { description: string; price: number }[];

  const total = items.reduce((sum, item) => sum + item.price, 0);

  // Upload image
  const fileExt = image.name.split(".").pop();
  const fileName = `${Date.now()}.${fileExt}`;
  const filePath = `receipts/${fileName}`;

  const { error: uploadError } = await supabase.storage
    .from("outfit-images")
    .upload(filePath, image);

  if (uploadError) {
    console.error("Error uploading image:", uploadError);
    return null;
  }

  const { data: urlData } = supabase.storage
    .from("outfit-images")
    .getPublicUrl(filePath);

  // Insert receipt
  const { data: receipt, error: receiptError } = await supabase
    .from("receipts")
    .insert({
      outfit_date,
      image_url: urlData.publicUrl,
      header_text: header_text || "MY CLOSET",
      tagline: tagline || "Looking good, feeling great",
      total,
      notes: notes || null,
    })
    .select()
    .single();

  if (receiptError) {
    console.error("Error creating receipt:", receiptError);
    return null;
  }

  // Insert items
  if (items.length > 0) {
    const receiptItems = items.map((item, index) => ({
      receipt_id: receipt.id,
      description: item.description,
      price: item.price,
      sort_order: index,
    }));

    const { error: itemsError } = await supabase
      .from("receipt_items")
      .insert(receiptItems);

    if (itemsError) {
      console.error("Error creating receipt items:", itemsError);
    }
  }

  return receipt.id;
}

export async function updateReceipt(
  id: string,
  formData: FormData
): Promise<boolean> {
  const supabase = createClient();

  const outfit_date = formData.get("outfit_date") as string;
  const header_text = formData.get("header_text") as string;
  const tagline = formData.get("tagline") as string;
  const notes = formData.get("notes") as string;
  const itemsJson = formData.get("items") as string;
  const items = JSON.parse(itemsJson) as { description: string; price: number }[];
  const image = formData.get("image") as File | null;

  const total = items.reduce((sum, item) => sum + item.price, 0);

  const updateData: Record<string, unknown> = {
    outfit_date,
    header_text,
    tagline,
    total,
    notes: notes || null,
  };

  // Upload new image if provided
  if (image && image.size > 0) {
    const fileExt = image.name.split(".").pop();
    const fileName = `${Date.now()}.${fileExt}`;
    const filePath = `receipts/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from("outfit-images")
      .upload(filePath, image);

    if (uploadError) {
      console.error("Error uploading image:", uploadError);
      return false;
    }

    const { data: urlData } = supabase.storage
      .from("outfit-images")
      .getPublicUrl(filePath);

    updateData.image_url = urlData.publicUrl;
  }

  const { error: updateError } = await supabase
    .from("receipts")
    .update(updateData)
    .eq("id", id);

  if (updateError) {
    console.error("Error updating receipt:", updateError);
    return false;
  }

  // Replace items: delete old ones and insert new ones
  await supabase.from("receipt_items").delete().eq("receipt_id", id);

  if (items.length > 0) {
    const receiptItems = items.map((item, index) => ({
      receipt_id: id,
      description: item.description,
      price: item.price,
      sort_order: index,
    }));

    await supabase.from("receipt_items").insert(receiptItems);
  }

  return true;
}

export async function deleteReceipt(id: string): Promise<boolean> {
  const supabase = createClient();

  const { error } = await supabase.from("receipts").delete().eq("id", id);

  if (error) {
    console.error("Error deleting receipt:", error);
    return false;
  }

  return true;
}
