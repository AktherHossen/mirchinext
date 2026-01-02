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
    const { imageUrl, subcategoryId, subcategoryName } = await req.json();

    if (!imageUrl) {
      return new Response(
        JSON.stringify({ error: "imageUrl is required" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Skip if already a Supabase Storage URL for subcategories
    if (imageUrl.includes('supabase.co/storage') && imageUrl.includes('subcategories')) {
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

    // Skip placeholder images
    if (imageUrl.includes('via.placeholder.com')) {
      return new Response(
        JSON.stringify({
          error: "Cannot use placeholder images for subcategories",
        }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Download the image
    console.log(`Downloading image for subcategory: ${subcategoryName || subcategoryId}`);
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

    // Process image: Resize to 400x400 and convert to WebP
    // For now, we'll upload as-is (actual resizing requires image processing library)
    // TODO: Add actual resizing to 400x400 and WebP conversion
    let processedImage: Uint8Array = imageBytes;
    let contentType = "image/webp";
    
    // Note: Actual image resizing and WebP conversion would require:
    // - deno_image library (https://deno.land/x/deno_image)
    // - Or use an external image processing service
    // For now, we upload the image and it can be processed later

    // Generate a unique filename
    const sanitizedName = (subcategoryName || `subcategory_${subcategoryId || 'unknown'}`)
      .replace(/[^a-zA-Z0-9]/g, '_')
      .toLowerCase();
    const timestamp = Date.now();
    const fileName = `subcategories/${sanitizedName}_${timestamp}.webp`;
    
    // Upload to Supabase Storage
    const filePath = fileName;
    
    // Ensure bucket exists and is public
    const { data: buckets } = await supabase.storage.listBuckets();
    const bucketExists = buckets?.some(b => b.name === 'product-images');
    
    if (!bucketExists) {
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
        upsert: false, // Don't overwrite existing subcategory images
        cacheControl: '3600',
      });

    if (uploadError) {
      throw new Error(`Failed to upload image: ${uploadError.message}`);
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from("product-images")
      .getPublicUrl(filePath);

    console.log(`Subcategory image processed and uploaded: ${publicUrl}`);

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
    console.error("Error processing subcategory image:", error);
    return new Response(
      JSON.stringify({
        error: error.message || "Failed to process subcategory image",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});







