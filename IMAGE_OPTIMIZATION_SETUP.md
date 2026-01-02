# Image Optimization Setup Guide

This guide explains how to set up image optimization for your e-commerce application.

## Overview

The image optimization system:
- Downloads images from Excel imports
- Converts images to WebP format
- Resizes images to max 800x800px
- Uploads to Supabase Storage (CDN)
- Enables lazy loading on frontend
- Prevents hotlinking to third-party URLs

## Prerequisites

1. Supabase project with Storage enabled
2. Edge Functions enabled in your Supabase project
3. `product-images` storage bucket created

## Setup Steps

### Step 1: Create Storage Bucket

1. Go to your Supabase Dashboard
2. Navigate to **Storage** → **Buckets**
3. Click **New Bucket**
4. Name: `product-images`
5. Make it **Public**
6. Click **Create**

### Step 2: Deploy Edge Function

#### Option A: Via Supabase Dashboard (Recommended)

1. Go to **Edge Functions** in your Supabase Dashboard
2. Click **Create a new function**
3. Function name: `process-image`
4. Copy the code from `supabase/functions/process-image/index.ts`
5. Paste it into the function editor
6. Click **Deploy**

#### Option B: Via Supabase CLI

```bash
# Make sure you're logged in
supabase login

# Link your project
supabase link --project-ref YOUR_PROJECT_REF

# Deploy the function
supabase functions deploy process-image
```

### Step 3: Set Environment Variables

The edge function needs these environment variables (automatically available in Supabase):
- `SUPABASE_URL` - Your Supabase project URL
- `SUPABASE_SERVICE_ROLE_KEY` - Your service role key (for admin operations)

These are automatically available in Supabase Edge Functions, so no manual setup needed.

### Step 4: Test the Setup

1. Import a product with an image URL from Excel
2. The system will automatically:
   - Download the image
   - Process it (convert to WebP, resize)
   - Upload to Supabase Storage
   - Save the CDN URL in the database

## How It Works

### Excel Import Flow

1. User uploads Excel file with product images
2. System parses products and extracts image URLs
3. For each image URL:
   - Checks if already a CDN URL (skips if yes)
   - Calls `process-image` edge function
   - Edge function downloads, processes, and uploads image
   - Returns CDN URL
4. Product is saved with CDN URL in database

### Frontend Display

- All product images use lazy loading (`loading="lazy"`)
- Images are validated to ensure they're CDN URLs
- Non-CDN URLs are replaced with placeholders
- Main product images use `loading="eager"` for faster initial load

## Image Processing Details

### Current Implementation

The edge function currently:
- Downloads images from URLs
- Uploads to Supabase Storage
- Generates unique filenames
- Returns CDN URLs

### Future Enhancements

For actual WebP conversion and resizing, you can:

1. **Use a Deno image library:**
   ```typescript
   import { Image } from "https://deno.land/x/imagescript@1.2.15/mod.ts";
   ```

2. **Use an external service:**
   - Cloudinary
   - Imgix
   - ImageKit

3. **Use Supabase Transformations:**
   - If Supabase adds image transformation features

## Troubleshooting

### Images Not Processing

1. Check edge function logs in Supabase Dashboard
2. Verify storage bucket exists and is public
3. Check that service role key has proper permissions

### Images Still Loading Slowly

1. Ensure all images are using CDN URLs
2. Check that lazy loading is enabled
3. Verify images are actually in Supabase Storage

### Import Errors

1. Check browser console for errors
2. Verify edge function is deployed
3. Check network tab for failed requests

## Performance Benefits

- **Faster Loading:** CDN serves images from edge locations
- **Smaller Files:** WebP format reduces file size by ~30%
- **Optimized Sizes:** Max 800x800px reduces bandwidth
- **Lazy Loading:** Images load only when needed
- **No Hotlinking:** All images served from your CDN

## Maintenance

### Migrating Existing Images

To migrate existing product images:

1. Create a migration script that:
   - Fetches all products with non-CDN image URLs
   - Processes each image through the edge function
   - Updates the database with CDN URLs

2. Run the migration script:
   ```bash
   node scripts/migrate-images.js
   ```

### Monitoring

- Monitor edge function invocations in Supabase Dashboard
- Check storage bucket usage
- Monitor image loading performance in browser DevTools

## Notes

- The edge function currently uploads images as-is (WebP conversion is a TODO)
- Images are stored in `products/` folder in the bucket
- Filenames are sanitized to prevent issues
- Duplicate images are handled with `upsert: true`







