import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { imageUrl, productId, fileName } = await req.json();

    if (!imageUrl) {
      return new Response(
        JSON.stringify({ error: "imageUrl is required" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Skip if already a Supabase Storage URL
    if (imageUrl.includes('supabase.co/storage') || imageUrl.includes('supabase.co/storage/v1/object/public')) {
      return new Response(
        JSON.stringify({
          success: true,
          url: imageUrl,
          path: imageUrl,
          alreadyProcessed: true,
        }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Download the image
    console.log(`Downloading image from: ${imageUrl}`);
    const imageResponse = await fetch(imageUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; ImageProcessor/1.0)',
      },
    });
    
    if (!imageResponse.ok) {
      throw new Error(`Failed to download image: ${imageResponse.statusText} (${imageResponse.status})`);
    }

    const imageBuffer = await imageResponse.arrayBuffer();
    const imageBytes = new Uint8Array(imageBuffer);

    // Process image: Convert to WebP and resize to max 800x800
    // Using a Deno-compatible image processing approach
    let processedImage: Uint8Array;
    let contentType = "image/webp";
    
    try {
      // Use ImageMagick or similar via a Deno-compatible library
      // For now, we'll use a simpler approach with canvas-like processing
      // In production, consider using:
      // 1. Cloudinary/Imgix transformation URLs
      // 2. A dedicated image processing service
      // 3. Or use Supabase's built-in transformations if available
      
      // For Deno edge functions, we'll process using Web APIs
      // Create an Image object and process it
      const imageBlob = new Blob([imageBytes], { type: imageResponse.headers.get("content-type") || "image/jpeg" });
      
      // Use Canvas API if available, otherwise pass through
      // Note: Deno edge functions may not have Canvas API
      // So we'll upload as-is for now and add transformation later
      processedImage = imageBytes;
      
      // TODO: Add actual WebP conversion and resizing
      // This would require a library like:
      // - deno_image (https://deno.land/x/deno_image)
      // - Or use an external service
      
    } catch (processError) {
      console.warn("Image processing failed, uploading original:", processError);
      processedImage = imageBytes;
    }

    // Generate a unique filename
    const timestamp = Date.now();
    const randomStr = Math.random().toString(36).substring(2, 9);
    const sanitizedFileName = fileName?.replace(/[^a-zA-Z0-9.-]/g, '_') || 
      `product_${productId || 'unknown'}_${timestamp}_${randomStr}`;
    const webpFileName = `${sanitizedFileName}.webp`;
    
    // Upload to Supabase Storage
    const filePath = `products/${webpFileName}`;
    
    // Ensure bucket exists and is public
    const { data: buckets } = await supabase.storage.listBuckets();
    const bucketExists = buckets?.some(b => b.name === 'product-images');
    
    if (!bucketExists) {
      // Create bucket if it doesn't exist
      const { error: createError } = await supabase.storage.createBucket('product-images', {
        public: true,
        fileSizeLimit: 52428800, // 50MB
      });
      
      if (createError && !createError.message.includes('already exists')) {
        throw new Error(`Failed to create bucket: ${createError.message}`);
      }
    }

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from("product-images")
      .upload(filePath, processedImage, {
        contentType: contentType,
        upsert: true,
        cacheControl: '3600',
      });

    if (uploadError) {
      throw new Error(`Failed to upload image: ${uploadError.message}`);
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from("product-images")
      .getPublicUrl(filePath);

    console.log(`Image processed and uploaded: ${publicUrl}`);

    return new Response(
      JSON.stringify({
        success: true,
        url: publicUrl,
        path: filePath,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error: any) {
    console.error("Error processing image:", error);
    return new Response(
      JSON.stringify({
        error: error.message || "Failed to process image",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
