# Outfit Receipts

Turn your daily outfits into stylish receipt-style cards. Upload outfit photos, add clothing item details, and browse your collection organized by day, week, or month.

## Features

- **Receipt-style outfit cards** with torn-edge effect, dotted separators, barcodes, and receipt typography
- **Image upload** with drag-and-drop support and live preview
- **Collection gallery** with grid view and time-based grouping (day/week/month)
- **Search** across item descriptions
- **Edit & delete** receipts
- **Export as PNG** for sharing

## Tech Stack

- **Next.js 14+** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **Supabase** (PostgreSQL + Storage)

## Getting Started

### 1. Clone and install

```bash
git clone <your-repo-url>
cd outfit-receipts
npm install
```

### 2. Set up Supabase

1. Create a free project at [supabase.com](https://supabase.com)
2. Go to the **SQL Editor** and run the contents of `supabase/schema.sql`
3. Go to **Storage** and create a bucket called `outfit-images` (set it to **Public**)
4. Copy your project URL and anon key from **Settings > API**

### 3. Configure environment variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local` with your Supabase credentials:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to start creating outfit receipts.

## Project Structure

```
src/
  app/
    page.tsx              # Gallery / home page
    create/page.tsx       # Create new receipt
    receipt/[id]/page.tsx # Receipt detail, edit, delete, export
  components/
    ReceiptCard.tsx       # Core receipt card component
    GalleryView.tsx       # Gallery with time grouping
    ImageUpload.tsx       # Drag-and-drop image upload
    ItemForm.tsx          # Dynamic clothing items form
    ReceiptDetail.tsx     # Detail view with edit/delete/export
    Navbar.tsx            # Navigation bar
    Toast.tsx             # Toast notifications
    TimeGroupTabs.tsx     # Day/Week/Month filter tabs
  lib/
    actions.ts            # Server actions (CRUD)
    types.ts              # TypeScript types
    utils.ts              # Date grouping, formatting utilities
    supabase/
      client.ts           # Browser Supabase client
      server.ts           # Server Supabase client
supabase/
  schema.sql              # Database schema
```
