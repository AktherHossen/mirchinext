import { useState } from 'react';
import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Upload, FileSpreadsheet, CheckCircle2, XCircle, Loader2, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase, getCurrentUser } from '@/lib/supabase';
import { toast } from 'sonner';
import { formatEuro, parseGermanNumber } from '@/lib/utils';
import { generateSubcategoryImage } from '@/lib/subcategoryImageUtils';

interface ParsedProduct {
  name: string;
  price: number;
  cost_price?: number;
  per_kg_price?: number;
  sku?: string;
  category: string;
  sub_category?: string;
  description?: string;
  image?: string;
  quantity?: number;
  unit?: string;
  status?: string;
  brand_name?: string;
  tags?: string[];
  nutrition_info?: any;
  variants?: Array<{ sku: string; name: string; price?: number }>;
  best_seller?: boolean;
  is_offer?: boolean;
  compare_at_price?: number;
  discount_value?: number;
}

const ImportProducts = () => {
  const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<ParsedProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    // Validate file type
    const validTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
      'text/csv'
    ];
    
    if (!validTypes.includes(selectedFile.type) && !selectedFile.name.match(/\.(xlsx|xls|csv)$/i)) {
      toast.error('Please upload a valid Excel file (.xlsx, .xls, or .csv)');
      return;
    }

    setFile(selectedFile);
    parseExcelFile(selectedFile);
  };

  const parseExcelFile = async (file: File) => {
    try {
      setLoading(true);
      setErrors([]);
      
      // Dynamically import xlsx to avoid bundling issues
      const XLSX = await import('xlsx');
      
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data, { type: 'array' });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(firstSheet, { raw: false });

      if (!jsonData || jsonData.length === 0) {
        toast.error('The Excel file appears to be empty');
        setLoading(false);
        return;
      }

      // Parse the data according to the expected format
      const products: ParsedProduct[] = jsonData.map((row: any, index: number) => {
        // Map various column name formats to standard names
        const name = row['Item Name'] || row['name'] || row['Name'] || row['Product Name'] || '';
        const priceValue = row['Price (€)'] || row['Price (EUR)'] || row['price'] || row['Price'] || row['Selling Price'] || '0';
        const price = parseGermanNumber(priceValue);
        const costPriceValue = row['Cost Price'] || row['cost_price'] || row['Cost'] || '';
        const costPrice = costPriceValue ? parseGermanNumber(costPriceValue) : '';
        const perKgPriceValue = row['Per Kg Selling Price'] || row['Per Kg Price'] || row['per_kg_price'] || row['Per Kg'] || row['Price Per Kg'] || '';
        const perKgPrice = perKgPriceValue ? parseGermanNumber(perKgPriceValue) : undefined;
        const sku = row['Seller SKU'] || row['sku'] || row['SKU'] || '';
        let category = row['Category Path'] || row['category'] || row['Category'] || '';
        let subCategory = row['Sub Category'] || row['sub_category'] || row['Subcategory'] || '';
        const description = row['Description'] || row['description'] || '';
        const image = row['Image URL 1'] || row['image_url_1'] || row['Image'] || row['image'] || '';
        const quantity = parseInt(row['Quantity'] || row['quantity'] || row['Stock'] || '0', 10);
        const unit = row['Unit'] || row['unit'] || 'piece';
        const brandName = row['Brand Name'] || row['brand_name'] || row['Brand'] || '';
        
        // Parse best_seller column (handle TRUE/FALSE, "TRUE"/"FALSE", true/false, 1/0, etc.)
        const bestSellerValue = row['best_seller'] || row['Best Seller'] || row['bestSeller'] || row['Best Seller'] || '';
        let bestSeller: boolean | undefined = undefined;
        if (bestSellerValue !== '' && bestSellerValue !== null && bestSellerValue !== undefined) {
          const bestSellerStr = String(bestSellerValue).trim().toUpperCase();
          // Handle various formats: TRUE, FALSE, "TRUE", "FALSE", true, false, 1, 0, Yes, No, etc.
          if (bestSellerStr === 'TRUE' || bestSellerStr === '1' || bestSellerStr === 'YES' || bestSellerStr === 'Y') {
            bestSeller = true;
          } else if (bestSellerStr === 'FALSE' || bestSellerStr === '0' || bestSellerStr === 'NO' || bestSellerStr === 'N') {
            bestSeller = false;
          }
        }
        
        // Parse is_offer column (handle TRUE/FALSE, "TRUE"/"FALSE", true/false, 1/0, etc.)
        const isOfferValue = row['is_offer'] || row['Is Offer'] || row['isOffer'] || row['offer_price'] || row['Offer Price'] || '';
        let isOffer: boolean | undefined = undefined;
        if (isOfferValue !== '' && isOfferValue !== null && isOfferValue !== undefined) {
          const isOfferStr = String(isOfferValue).trim().toUpperCase();
          // Handle various formats: TRUE, FALSE, "TRUE", "FALSE", true, false, 1, 0, Yes, No, etc.
          if (isOfferStr === 'TRUE' || isOfferStr === '1' || isOfferStr === 'YES' || isOfferStr === 'Y') {
            isOffer = true;
          } else if (isOfferStr === 'FALSE' || isOfferStr === '0' || isOfferStr === 'NO' || isOfferStr === 'N') {
            isOffer = false;
          }
        }
        
        // Parse compare_at_price column
        const compareAtPriceValue = row['compare_at_price'] || row['Compare At Price'] || row['compareAtPrice'] || row['Compare At Price'] || row['compare_at_pri'] || '';
        const compareAtPrice = compareAtPriceValue ? parseGermanNumber(compareAtPriceValue) : undefined;
        
        // Parse discount_value column
        const discountValueStr = row['discount_value'] || row['Discount Value'] || row['discountValue'] || row['Discount Value'] || row['discount_type'] || '';
        const discountValue = discountValueStr ? parseInt(String(discountValueStr).trim(), 10) : undefined;
        
        // Parse tags (Tag 1-5)
        const tags: string[] = [];
        for (let i = 1; i <= 5; i++) {
          const tag = row[`Tag ${i}`] || row[`tag_${i}`] || '';
          if (tag && String(tag).trim()) {
            tags.push(String(tag).trim());
          }
        }
        
        // Parse variants (Varient 1-3)
        const variants: Array<{ sku: string; name: string; price?: number }> = [];
        for (let i = 1; i <= 3; i++) {
          const variant = row[`Varient ${i}`] || row[`Variant ${i}`] || row[`varient_${i}`] || row[`variant_${i}`] || '';
          if (variant && String(variant).trim()) {
            // Parse variant format: "10kg(310)" or "5kg(305)"
            const variantStr = String(variant).trim();
            const match = variantStr.match(/^(.+?)\((\d+)\)$/);
            if (match) {
              variants.push({
                name: match[1].trim(),
                sku: match[2].trim()
              });
            } else {
              // If no SKU in parentheses, use the variant text as name
              variants.push({
                name: variantStr
              });
            }
          }
        }
        
        // Parse nutrition info
        const nutritionInfoStr = row['Nutrition Infro'] || row['Nutrition Info'] || row['nutrition_info'] || '';
        let nutritionInfo: any = null;
        if (nutritionInfoStr && String(nutritionInfoStr).trim()) {
          const nutritionStr = String(nutritionInfoStr).trim();
          // Try to parse as JSON first
          try {
            nutritionInfo = JSON.parse(nutritionStr);
          } catch {
            // If not JSON, try to parse common text formats
            // Format: "Calories: 350, Protein: 8g, Carbs: 75g, Fat: 1g"
            const textFormat = nutritionStr.match(/(?:Calories|calories)[:\s]+([^,]+)[,\s]+(?:Protein|protein)[:\s]+([^,]+)[,\s]+(?:Carbs|carbs)[:\s]+([^,]+)[,\s]+(?:Fat|fat)[:\s]+([^,]+)/i);
            if (textFormat) {
              nutritionInfo = {
                calories: textFormat[1].trim(),
                protein: textFormat[2].trim(),
                carbs: textFormat[3].trim(),
                fat: textFormat[4].trim()
              };
            } else {
              // Try key-value pairs separated by commas or newlines
              const keyValuePairs: any = {};
              const pairs = nutritionStr.split(/[,;\n]/);
              pairs.forEach(pair => {
                const match = pair.match(/([^:]+):\s*(.+)/);
                if (match) {
                  const key = match[1].trim().toLowerCase().replace(/\s+/g, '_');
                  const value = match[2].trim();
                  keyValuePairs[key] = value;
                }
              });
              
              if (Object.keys(keyValuePairs).length > 0) {
                nutritionInfo = keyValuePairs;
              } else {
                // If no structured format found, store as text description
                nutritionInfo = { description: nutritionStr };
              }
            }
          }
        }

        // Auto-split category if it contains " > " or ">" or " / " or "/" separator
        // Example: "Flour & Atta > White Flour" becomes category: "Flour & Atta", subcategory: "White Flour"
        const categoryStr = String(category).trim();
        if (categoryStr && !subCategory) {
          // Try different separators: " > ", ">", " / ", "/"
          const separators = [' > ', '>', ' / ', '/', ' | ', '|'];
          for (const separator of separators) {
            if (categoryStr.includes(separator)) {
              const parts = categoryStr.split(separator).map(p => p.trim()).filter(p => p);
              if (parts.length >= 2) {
                category = parts[0];
                subCategory = parts.slice(1).join(' > '); // Join multiple parts with " > "
                break;
              }
            }
          }
        }

        return {
          name: String(name).trim(),
          price: isNaN(price) || price <= 0 ? 0 : price,
          cost_price: costPrice && typeof costPrice === 'number' && !isNaN(costPrice) && costPrice > 0 ? costPrice : undefined,
          per_kg_price: perKgPrice && typeof perKgPrice === 'number' && !isNaN(perKgPrice) && perKgPrice > 0 ? perKgPrice : undefined,
          sku: String(sku).trim() || undefined,
          category: String(category).trim(),
          sub_category: subCategory ? String(subCategory).trim() : undefined,
          description: String(description).trim() || undefined,
          image: String(image).trim() || undefined,
          quantity: isNaN(quantity) ? 0 : quantity,
          unit: String(unit).trim() || 'piece',
          status: 'active',
          brand_name: brandName ? String(brandName).trim() : undefined,
          tags: tags.length > 0 ? tags : undefined,
          nutrition_info: nutritionInfo,
          variants: variants.length > 0 ? variants : undefined,
          best_seller: bestSeller, // Include best_seller from Excel
          is_offer: isOffer, // Include is_offer from Excel
          compare_at_price: compareAtPrice && typeof compareAtPrice === 'number' && !isNaN(compareAtPrice) && compareAtPrice > 0 ? compareAtPrice : undefined, // Include compare_at_price from Excel
          discount_value: discountValue && !isNaN(discountValue) && discountValue > 0 ? discountValue : undefined // Include discount_value from Excel
        };
      });

      // Validate parsed data
      const validationErrors: string[] = [];
      products.forEach((product, index) => {
        if (!product.name) {
          validationErrors.push(`Row ${index + 2}: Missing product name`);
        }
        if (!product.category) {
          validationErrors.push(`Row ${index + 2}: Missing category`);
        }
        if (product.price <= 0) {
          validationErrors.push(`Row ${index + 2}: Invalid price (must be greater than 0)`);
        }
      });

      if (validationErrors.length > 0) {
        setErrors(validationErrors);
        toast.warning(`Found ${validationErrors.length} validation errors. Please review before importing.`);
      }

      setParsedData(products);
      toast.success(`Successfully parsed ${products.length} products from Excel file`);
    } catch (error) {
      console.error('Error parsing Excel file:', error);
      toast.error('Failed to parse Excel file. Please check the file format.');
      setErrors([`Error parsing file: ${error instanceof Error ? error.message : 'Unknown error'}`]);
    } finally {
      setLoading(false);
    }
  };

  const handleImport = async () => {
    if (parsedData.length === 0) {
      toast.error('No products to import');
      return;
    }

    try {
      setImporting(true);
      
      // Check session before importing
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      if (sessionError || !session?.user) {
        toast.error('Session expired. Please log in again.');
        navigate('/login');
        return;
      }
      
      const user = session.user;

      // Check for duplicate SKUs in the import data
      const skuMap = new Map<string, number>();
      const duplicateSkus: string[] = [];
      parsedData.forEach((product, index) => {
        if (product.sku) {
          if (skuMap.has(product.sku)) {
            if (!duplicateSkus.includes(product.sku)) {
              duplicateSkus.push(product.sku);
            }
          } else {
            skuMap.set(product.sku, index);
          }
        }
      });

      if (duplicateSkus.length > 0) {
        toast.warning(`Found ${duplicateSkus.length} duplicate SKU(s) in Excel: ${duplicateSkus.join(', ')}. These will cause import errors.`);
      }

      // Check for existing SKUs in database
      const allSkus = parsedData
        .map(p => p.sku)
        .filter((sku): sku is string => !!sku)
        .concat(
          parsedData
            .flatMap(p => p.variants?.map(v => v.sku) || [])
            .filter((sku): sku is string => !!sku)
        );

      if (allSkus.length > 0) {
        const { data: existingProducts } = await supabase
          .from('products')
          .select('sku')
          .in('sku', allSkus);

        const existingSkus = new Set(existingProducts?.map(p => p.sku) || []);
        const conflictingSkus = allSkus.filter(sku => existingSkus.has(sku));

        if (conflictingSkus.length > 0) {
          toast.warning(`Found ${conflictingSkus.length} SKU(s) that already exist in database: ${conflictingSkus.slice(0, 5).join(', ')}${conflictingSkus.length > 5 ? '...' : ''}. These products will fail to import.`);
        }
      }

      // Create import log entry
      const { data: importLog, error: logError } = await supabase
        .from('product_imports')
        .insert({
          admin_id: user.id,
          file_name: file?.name || 'unknown.xlsx',
          total_rows: parsedData.length,
          status: 'processing'
        })
        .select()
        .single();

      if (logError) {
        console.error('Error creating import log:', logError);
      }

      let successCount = 0;
      let errorCount = 0;
      const importErrors: string[] = [];

      // Step 1: Create categories and subcategories in database
      const categoryMap = new Map<string, string>(); // category name -> category_id
      const subcategoryMap = new Map<string, string>(); // "category|subcategory" -> subcategory_id

      // Collect all unique categories and subcategories
      const uniqueCategories = new Set<string>();
      const categorySubcategoryPairs = new Map<string, Set<string>>(); // category -> Set of subcategories

      for (const product of parsedData) {
        if (product.category) {
          uniqueCategories.add(product.category);
          if (!categorySubcategoryPairs.has(product.category)) {
            categorySubcategoryPairs.set(product.category, new Set());
          }
          if (product.sub_category) {
            categorySubcategoryPairs.get(product.category)!.add(product.sub_category);
          } else {
            // If no subcategory, use category as subcategory
            categorySubcategoryPairs.get(product.category)!.add(product.category);
          }
        }
      }

      // Create categories in database
      for (const categoryName of uniqueCategories) {
        try {
          // Check if category exists
          const { data: existingCategory } = await supabase
            .from('categories')
            .select('id')
            .eq('name', categoryName)
            .single();

          if (existingCategory) {
            categoryMap.set(categoryName, existingCategory.id);
          } else {
            // Create new category
            const { data: newCategory, error: catError } = await supabase
              .from('categories')
              .insert({ name: categoryName })
              .select()
              .single();

            if (catError) {
              console.error(`Error creating category "${categoryName}":`, catError);
              importErrors.push(`Failed to create category "${categoryName}": ${catError.message}`);
            } else if (newCategory) {
              categoryMap.set(categoryName, newCategory.id);
            }
          }
        } catch (err: any) {
          console.error(`Error processing category "${categoryName}":`, err);
        }
      }

      // Create subcategories in database
      for (const [categoryName, subcategories] of categorySubcategoryPairs.entries()) {
        const categoryId = categoryMap.get(categoryName);
        if (!categoryId) continue;

        for (const subcategoryName of subcategories) {
          try {
            const key = `${categoryName}|${subcategoryName}`;
            
            // Check if subcategory exists
            const { data: existingSubcategory } = await supabase
              .from('subcategories')
              .select('id')
              .eq('category_id', categoryId)
              .eq('name', subcategoryName)
              .single();

            if (existingSubcategory) {
              subcategoryMap.set(key, existingSubcategory.id);
            } else {
              // Create new subcategory
              const { data: newSubcategory, error: subError } = await supabase
                .from('subcategories')
                .insert({
                  category_id: categoryId,
                  name: subcategoryName
                })
                .select()
                .single();

              if (subError) {
                console.error(`Error creating subcategory "${subcategoryName}":`, subError);
                importErrors.push(`Failed to create subcategory "${subcategoryName}": ${subError.message}`);
              } else if (newSubcategory) {
                subcategoryMap.set(key, newSubcategory.id);
              }
            }
          } catch (err: any) {
            console.error(`Error processing subcategory "${subcategoryName}":`, err);
          }
        }
      }

      // Helper function to process image through edge function
      const processImage = async (imageUrl: string, productName: string, index: number): Promise<string> => {
        if (!imageUrl || imageUrl.includes('supabase.co/storage') || imageUrl.includes('via.placeholder.com')) {
          return imageUrl; // Skip if already CDN URL or placeholder
        }

        try {
          const { data, error } = await supabase.functions.invoke('process-image', {
            body: {
              imageUrl: imageUrl,
              productId: `import_${index}`,
              fileName: `${productName.replace(/[^a-zA-Z0-9]/g, '_')}_${index}.jpg`,
            },
          });

          if (error) {
            console.error(`Error processing image for ${productName}:`, error);
            return imageUrl; // Fallback to original URL
          }

          if (data?.success && data?.url) {
            return data.url;
          }

          return imageUrl; // Fallback to original URL
        } catch (err) {
          console.error(`Error processing image for ${productName}:`, err);
          return imageUrl; // Fallback to original URL
        }
      };

      // Process products: All products are standalone now
      // Variants column is ignored - related products are found by brand name
      const productsToInsert: any[] = [];

      // Process images in batches to avoid overwhelming the edge function
      const imageProcessingPromises: Promise<void>[] = [];
      const processedImages = new Map<number, string>();

      for (let i = 0; i < parsedData.length; i++) {
        const product = parsedData[i];
        if (product.image && !product.image.includes('supabase.co/storage')) {
          imageProcessingPromises.push(
            processImage(product.image, product.name, i).then((processedUrl) => {
              processedImages.set(i, processedUrl);
            })
          );
        }
      }

      // Wait for all images to be processed (with timeout)
      if (imageProcessingPromises.length > 0) {
        toast.info(`Processing ${imageProcessingPromises.length} product images...`);
        await Promise.allSettled(imageProcessingPromises);
        toast.success('Image processing completed');
      }

      for (let i = 0; i < parsedData.length; i++) {
        const product = parsedData[i];
        // All products are imported as standalone with their original names
        const subcategoryName = product.sub_category || product.category;
        const categoryId = categoryMap.get(product.category);
        const subcategoryKey = `${product.category}|${subcategoryName}`;
        const subcategoryId = subcategoryMap.get(subcategoryKey);

        // Extract variant SKUs from variants array
        const variantSkus = product.variants
          ? product.variants.map(v => v.sku).filter((sku): sku is string => !!sku)
          : [];

        // Use processed image URL if available, otherwise use original
        const finalImageUrl = processedImages.get(i) || product.image || 'https://via.placeholder.com/400';
        
        productsToInsert.push({
          name: product.name, // Use original name from Excel, don't modify it
          price: product.price,
          cost_price: product.cost_price,
          per_kg_price: product.per_kg_price,
          sku: product.sku,
          sku_type: 'Standalone', // All products are standalone
          category: product.category,
          sub_category: subcategoryName,
          category_id: categoryId,
          subcategory_id: subcategoryId,
          image: finalImageUrl,
          images: finalImageUrl !== 'https://via.placeholder.com/400' ? [finalImageUrl] : [],
          quantity: product.quantity || 0,
          in_stock: (product.quantity || 0) > 0,
          unit: product.unit || 'piece',
          description: product.description,
          brand_name: product.brand_name,
          tags: product.tags || [],
          nutrition_info: product.nutrition_info,
          variant_skus: variantSkus.length > 0 ? variantSkus : null, // Store variant SKUs
          status: product.status || 'active',
          best_seller: product.best_seller !== undefined ? product.best_seller : false, // Import best_seller from Excel, default to false
          is_offer: product.is_offer !== undefined ? product.is_offer : false, // Import is_offer from Excel, default to false
          compare_at_price: product.compare_at_price, // Import compare_at_price from Excel
          discount_value: product.discount_value, // Import discount_value from Excel
          created_by: user.id
        });
      }

      // Import all products as standalone (one by one to identify which products fail)
      // Use UPSERT to update existing products (based on SKU) or insert new ones
      // Track subcategories that have been processed to avoid duplicate image generation
      const processedSubcategories = new Set<string>();
      
      if (productsToInsert.length > 0) {
        for (let i = 0; i < productsToInsert.length; i++) {
          const product = productsToInsert[i];
          try {
            // Use upsert: if SKU exists, update the product; otherwise insert new
            const { data, error } = await supabase
              .from('products')
              .upsert(product, {
                onConflict: 'sku', // Use SKU as the conflict resolution key
                ignoreDuplicates: false // Update existing records instead of ignoring
              })
              .select();

            if (error) {
              errorCount += 1;
              const errorMsg = `Row ${i + 2}: "${product.name}" - ${error.message}`;
              importErrors.push(errorMsg);
              console.error(`Error importing/updating product "${product.name}":`, error);
            } else {
              successCount += data?.length || 0;
              
              // Generate subcategory image if needed (only once per subcategory)
              if (product.subcategory_id && product.image && !processedSubcategories.has(product.subcategory_id)) {
                // Check if subcategory already has an image
                const { data: subcategory } = await supabase
                  .from('subcategories')
                  .select('image, name')
                  .eq('id', product.subcategory_id)
                  .single();
                
                if (subcategory && (!subcategory.image || subcategory.image.trim() === '')) {
                  // Generate subcategory image (runs asynchronously, doesn't block import)
                  processedSubcategories.add(product.subcategory_id);
                  generateSubcategoryImage(
                    product.image,
                    product.subcategory_id,
                    subcategory.name
                  ).catch(err => {
                    console.error(`Failed to generate subcategory image for ${subcategory.name}:`, err);
                  });
                } else if (subcategory?.image) {
                  // Subcategory already has image, mark as processed
                  processedSubcategories.add(product.subcategory_id);
                }
              }
            }
          } catch (err: any) {
            errorCount += 1;
            importErrors.push(`Row ${i + 2}: "${product.name}" - ${err.message || 'Unknown error'}`);
            console.error(`Error importing product "${product.name}":`, err);
          }
        }
      }

      // Update import log
      if (importLog) {
        await supabase
          .from('product_imports')
          .update({
            success_count: successCount,
            error_count: errorCount,
            errors: importErrors.length > 0 ? importErrors : null,
            status: errorCount === 0 ? 'completed' : 'completed'
          })
          .eq('id', importLog.id);
      }

      if (successCount > 0) {
        toast.success(`Successfully imported ${successCount} products!`);
        setTimeout(() => {
          navigate('/admin/products');
        }, 1500);
      }

      if (errorCount > 0) {
        const errorDetails = importErrors.slice(0, 10).join('\n');
        const moreErrors = importErrors.length > 10 ? `\n... and ${importErrors.length - 10} more errors` : '';
        toast.error(`Failed to import ${errorCount} products.`, {
          description: errorDetails + moreErrors,
          duration: 10000
        });
        console.error('Import errors:', importErrors);
      }
    } catch (error) {
      console.error('Error importing products:', error);
      toast.error(`Import failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setImporting(false);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <Button 
            variant="ghost" 
            onClick={() => navigate('/admin')}
            className="mb-4"
          >
            ← Back to Dashboard
          </Button>
          <h1 className="text-3xl font-bold">Import Products</h1>
          <p className="text-muted-foreground">Upload an Excel file to import products in bulk</p>
        </div>

            {/* File Upload */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Upload Excel File</CardTitle>
                <CardDescription>
                  Supported formats: .xlsx, .xls, .csv
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <Input
                      type="file"
                      accept=".xlsx,.xls,.csv"
                      onChange={handleFileChange}
                      disabled={loading || importing}
                    />
                  </div>
                  {file && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <FileSpreadsheet className="h-4 w-4" />
                      <span>{file.name}</span>
                    </div>
                  )}
                </div>
                
                {loading && (
                  <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Parsing Excel file...</span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Validation Errors */}
            {errors.length > 0 && (
              <Card className="mb-6 border-destructive">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-destructive">
                    <AlertCircle className="h-5 w-5" />
                    Validation Errors
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="list-disc list-inside space-y-1 text-sm text-destructive">
                    {errors.slice(0, 10).map((error, index) => (
                      <li key={index}>{error}</li>
                    ))}
                    {errors.length > 10 && (
                      <li className="text-muted-foreground">
                        ... and {errors.length - 10} more errors
                      </li>
                    )}
                  </ul>
                </CardContent>
              </Card>
            )}

            {/* Preview Table */}
            {parsedData.length > 0 && (
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle>Preview ({parsedData.length} products)</CardTitle>
                  <CardDescription>
                    Review the parsed data before importing
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>Category</TableHead>
                          <TableHead>Price</TableHead>
                          <TableHead>Cost Price</TableHead>
                          <TableHead>SKU</TableHead>
                          <TableHead>Brand</TableHead>
                          <TableHead>Tags</TableHead>
                          <TableHead>Variants</TableHead>
                          <TableHead>Quantity</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {parsedData.slice(0, 10).map((product, index) => (
                          <TableRow key={index}>
                            <TableCell className="font-medium">{product.name}</TableCell>
                            <TableCell>
                              {product.category}
                              {product.sub_category && (
                                <div className="text-xs text-muted-foreground">
                                  {product.sub_category}
                                </div>
                              )}
                            </TableCell>
                            <TableCell>{formatEuro(product.price)}</TableCell>
                            <TableCell>
                              {product.cost_price ? formatEuro(product.cost_price) : '-'}
                            </TableCell>
                            <TableCell className="font-mono text-sm">
                              {product.sku || '-'}
                            </TableCell>
                            <TableCell className="text-sm">
                              {product.brand_name || '-'}
                            </TableCell>
                            <TableCell className="text-xs">
                              {product.tags && product.tags.length > 0 ? (
                                <div className="flex flex-wrap gap-1">
                                  {product.tags.slice(0, 3).map((tag, i) => (
                                    <span key={i} className="px-1 py-0.5 bg-blue-100 dark:bg-blue-900 rounded text-xs">
                                      {tag}
                                    </span>
                                  ))}
                                  {product.tags.length > 3 && <span className="text-muted-foreground">+{product.tags.length - 3}</span>}
                                </div>
                              ) : '-'}
                            </TableCell>
                            <TableCell className="text-xs">
                              {product.variants && product.variants.length > 0 ? (
                                <div className="space-y-1">
                                  {product.variants.map((v, i) => (
                                    <div key={i} className="text-xs">
                                      {v.name} ({v.sku})
                                    </div>
                                  ))}
                                </div>
                              ) : '-'}
                            </TableCell>
                            <TableCell>{product.quantity || 0}</TableCell>
                            <TableCell>
                              <span className="text-xs px-2 py-1 rounded bg-green-100 text-green-800">
                                {product.status || 'active'}
                              </span>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                    {parsedData.length > 10 && (
                      <p className="text-sm text-muted-foreground mt-4 text-center">
                        Showing first 10 of {parsedData.length} products
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Import Button */}
            {parsedData.length > 0 && (
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Ready to import {parsedData.length} products</p>
                      <p className="text-sm text-muted-foreground">
                        {errors.length > 0 && 'Some products have validation errors. Review them before importing.'}
                      </p>
                    </div>
                    <Button
                      onClick={handleImport}
                      disabled={importing || errors.length > 0}
                      size="lg"
                    >
                      {importing ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Importing...
                        </>
                      ) : (
                        <>
                          <Upload className="mr-2 h-4 w-4" />
                          Import Products
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Instructions */}
            {parsedData.length === 0 && !loading && (
              <Card>
                <CardHeader>
                  <CardTitle>Excel File Format</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    Your Excel file should include the following columns:
                  </p>
                  <div className="mb-4 space-y-2">
                    <div className="p-3 bg-blue-50 dark:bg-blue-950 rounded-lg border border-blue-200 dark:border-blue-800">
                      <p className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-1">
                        💡 Tip: Category Auto-Split
                      </p>
                      <p className="text-xs text-blue-800 dark:text-blue-200">
                        You can write category and subcategory together using separators like: <code className="bg-blue-100 dark:bg-blue-900 px-1 rounded">"Flour & Atta &gt; White Flour"</code> or <code className="bg-blue-100 dark:bg-blue-900 px-1 rounded">"Rice / Basmati"</code>. The system will automatically split them!
                      </p>
                    </div>
                    <div className="p-3 bg-green-50 dark:bg-green-950 rounded-lg border border-green-200 dark:border-green-800">
                      <p className="text-sm font-medium text-green-900 dark:text-green-100 mb-1">
                        🇩🇪 German Standards
                      </p>
                      <p className="text-xs text-green-800 dark:text-green-200">
                        All prices are in <strong>Euro (€)</strong>. Use German number format: comma for decimals (e.g., <code className="bg-green-100 dark:bg-green-900 px-1 rounded">5,99</code> instead of <code className="bg-green-100 dark:bg-green-900 px-1 rounded">5.99</code>). The system will accept both formats.
                      </p>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Column Name</TableHead>
                          <TableHead>Required</TableHead>
                          <TableHead>Description</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow>
                          <TableCell className="font-mono">Item Name / name</TableCell>
                          <TableCell><CheckCircle2 className="h-4 w-4 text-green-600" /></TableCell>
                          <TableCell>Product name</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-mono">Price (€) / Price (EUR) / price</TableCell>
                          <TableCell><CheckCircle2 className="h-4 w-4 text-green-600" /></TableCell>
                          <TableCell>Selling price in Euro (German format: use comma for decimals, e.g., 5,99)</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-mono">Category Path / category</TableCell>
                          <TableCell><CheckCircle2 className="h-4 w-4 text-green-600" /></TableCell>
                          <TableCell>Product category. Supports "Category &gt; Subcategory" format (e.g., "Flour & Atta &gt; White Flour")</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-mono">Sub Category / sub_category</TableCell>
                          <TableCell><XCircle className="h-4 w-4 text-gray-400" /></TableCell>
                          <TableCell>Product subcategory (optional - can be included in category with " &gt; " separator)</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-mono">Cost Price / cost_price</TableCell>
                          <TableCell><XCircle className="h-4 w-4 text-gray-400" /></TableCell>
                          <TableCell>Buying rate in Euro (for profit tracking, German format: use comma for decimals)</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-mono">Seller SKU / sku</TableCell>
                          <TableCell><XCircle className="h-4 w-4 text-gray-400" /></TableCell>
                          <TableCell>Product SKU code</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-mono">Description</TableCell>
                          <TableCell><XCircle className="h-4 w-4 text-gray-400" /></TableCell>
                          <TableCell>Product description</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-mono">Image URL 1 / image_url_1</TableCell>
                          <TableCell><XCircle className="h-4 w-4 text-gray-400" /></TableCell>
                          <TableCell>Product image URL</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-mono">Quantity</TableCell>
                          <TableCell><XCircle className="h-4 w-4 text-gray-400" /></TableCell>
                          <TableCell>Stock quantity</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-mono">Brand Name / brand_name</TableCell>
                          <TableCell><XCircle className="h-4 w-4 text-gray-400" /></TableCell>
                          <TableCell>Product brand name</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-mono">Tag 1-5 / tag_1 to tag_5</TableCell>
                          <TableCell><XCircle className="h-4 w-4 text-gray-400" /></TableCell>
                          <TableCell>SEO tags (up to 5 tags, used for SEO but not shown on frontend)</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-mono">Varient 1-3 / Variant 1-3</TableCell>
                          <TableCell><XCircle className="h-4 w-4 text-gray-400" /></TableCell>
                          <TableCell>Product variants in format "Name(SKU)" e.g., "10kg(310)" or "5kg(305)". Creates child products linked to parent.</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-mono">Nutrition Infro / Nutrition Info</TableCell>
                          <TableCell><XCircle className="h-4 w-4 text-gray-400" /></TableCell>
                          <TableCell>Nutrition information (text or JSON format)</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            )}
      </div>
    </AdminLayout>
  );
};

export default ImportProducts;
