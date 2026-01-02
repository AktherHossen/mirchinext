import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AdminLayout } from '@/components/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase, checkIsAdmin } from '@/lib/supabase';
import { toast } from 'sonner';
import { Loader2, ArrowLeft } from 'lucide-react';
import { generateSubcategoryImage } from '@/lib/subcategoryImageUtils';

const ProductForm = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditMode = !!id;
  const [loading, setLoading] = useState(false);
  const [checkingAdmin, setCheckingAdmin] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    price: '',
    cost_price: '',
    category: '',
    sub_category: '',
    description: '',
    image: '',
    quantity: '0',
    unit: 'piece',
    status: 'active',
    brand_name: '',
  });

  useEffect(() => {
    checkAdminStatus();
    if (isEditMode) {
      fetchProduct();
    }
  }, [id]);

  const checkAdminStatus = async () => {
    try {
      setCheckingAdmin(true);
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        navigate('/login');
        return;
      }

      const admin = await checkIsAdmin(session.user.id);
      setIsAdmin(admin);
      
      if (!admin) {
        toast.error('You need to be added as an admin to update products.');
        navigate('/admin');
        return;
      }
    } catch (error: any) {
      console.error('Error checking admin status:', error);
      toast.error('Error checking admin status');
      navigate('/login');
    } finally {
      setCheckingAdmin(false);
    }
  };

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;

      if (data) {
        setFormData({
          name: data.name || '',
          sku: data.sku || '',
          price: data.price?.toString() || '',
          cost_price: data.cost_price?.toString() || '',
          category: data.category || '',
          sub_category: data.sub_category || '',
          description: data.description || '',
          image: data.image || '',
          quantity: data.quantity?.toString() || '0',
          unit: data.unit || 'piece',
          status: data.status || 'active',
          brand_name: data.brand_name || '',
        });
      }
    } catch (error: any) {
      console.error('Error fetching product:', error);
      toast.error('Failed to load product');
      navigate('/admin/products');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);

      // Verify admin status again before submitting
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        toast.error('Session expired. Please login again.');
        navigate('/login');
        return;
      }

      const admin = await checkIsAdmin(session.user.id);
      if (!admin) {
        toast.error('You need to be added as an admin to update products.');
        return;
      }

      const productData = {
        name: formData.name,
        sku: formData.sku || null,
        price: parseFloat(formData.price) || 0,
        cost_price: formData.cost_price ? parseFloat(formData.cost_price) : null,
        category: formData.category,
        sub_category: formData.sub_category || formData.category,
        description: formData.description || '',
        image: formData.image || 'https://via.placeholder.com/400',
        quantity: parseInt(formData.quantity) || 0,
        unit: formData.unit,
        status: formData.status,
        brand_name: formData.brand_name || null,
        in_stock: parseInt(formData.quantity) > 0,
        updated_at: new Date().toISOString(),
      };

      if (isEditMode) {
        const { error } = await supabase
          .from('products')
          .update(productData)
          .eq('id', id);

        if (error) throw error;
        toast.success('Product updated successfully!');
      } else {
        const { data: { user } } = await supabase.auth.getSession();
        
        // Get category_id and subcategory_id for linking
        let categoryId: string | null = null;
        let subcategoryId: string | null = null;
        
        // Find category
        const { data: category } = await supabase
          .from('categories')
          .select('id')
          .eq('name', formData.category)
          .single();
        
        if (category) {
          categoryId = category.id;
          
          // Find subcategory
          const subCategoryName = formData.sub_category || formData.category;
          const { data: subcategory } = await supabase
            .from('subcategories')
            .select('id, name, image')
            .eq('category_id', categoryId)
            .eq('name', subCategoryName)
            .single();
          
          if (subcategory) {
            subcategoryId = subcategory.id;
          }
        }
        
        const { error, data: insertedProduct } = await supabase
          .from('products')
          .insert({
            ...productData,
            category_id: categoryId,
            subcategory_id: subcategoryId,
            created_by: user?.id,
          })
          .select()
          .single();

        if (error) throw error;
        toast.success('Product created successfully!');
        
        // Generate subcategory image if needed (only for new products)
        if (subcategoryId && productData.image && !productData.image.includes('via.placeholder.com')) {
          // Check if subcategory already has an image
          const { data: subcategory } = await supabase
            .from('subcategories')
            .select('image, name')
            .eq('id', subcategoryId)
            .single();
          
          if (subcategory && (!subcategory.image || subcategory.image.trim() === '')) {
            // Generate subcategory image asynchronously (don't block navigation)
            generateSubcategoryImage(
              productData.image,
              subcategoryId,
              subcategory.name
            ).catch(err => {
              console.error('Failed to generate subcategory image:', err);
            });
          }
        }
      }

      navigate('/admin/products');
    } catch (error: any) {
      console.error('Error saving product:', error);
      toast.error(error.message || 'Failed to save product');
    } finally {
      setLoading(false);
    }
  };

  if (checkingAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <AdminLayout>
      <div className="max-w-4xl">
        <Button
          variant="ghost"
          onClick={() => navigate('/admin/products')}
          className="mb-4"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Products
        </Button>

        <Card>
              <CardHeader>
                <CardTitle>{isEditMode ? 'Edit Product' : 'Create New Product'}</CardTitle>
                <CardDescription>
                  {isEditMode ? 'Update product information' : 'Add a new product to your store'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Product Name *</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                        placeholder="Enter product name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="sku">SKU</Label>
                      <Input
                        id="sku"
                        value={formData.sku}
                        onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                        placeholder="Product SKU"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="price">Price (€) *</Label>
                      <Input
                        id="price"
                        type="number"
                        step="0.01"
                        value={formData.price}
                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                        required
                        placeholder="0.00"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="cost_price">Cost Price (€)</Label>
                      <Input
                        id="cost_price"
                        type="number"
                        step="0.01"
                        value={formData.cost_price}
                        onChange={(e) => setFormData({ ...formData, cost_price: e.target.value })}
                        placeholder="0.00"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="category">Category *</Label>
                      <Input
                        id="category"
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        required
                        placeholder="e.g., Rice, Flour & Atta"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="sub_category">Sub Category</Label>
                      <Input
                        id="sub_category"
                        value={formData.sub_category}
                        onChange={(e) => setFormData({ ...formData, sub_category: e.target.value })}
                        placeholder="e.g., Basmati Rice"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="quantity">Quantity *</Label>
                      <Input
                        id="quantity"
                        type="number"
                        value={formData.quantity}
                        onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                        required
                        placeholder="0"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="unit">Unit *</Label>
                      <Select
                        value={formData.unit}
                        onValueChange={(value) => setFormData({ ...formData, unit: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select unit" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="piece">Piece</SelectItem>
                          <SelectItem value="kg">Kilogram (kg)</SelectItem>
                          <SelectItem value="g">Gram (g)</SelectItem>
                          <SelectItem value="L">Liter (L)</SelectItem>
                          <SelectItem value="ml">Milliliter (ml)</SelectItem>
                          <SelectItem value="pack">Pack</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Product description"
                      rows={4}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="image">Image URL</Label>
                      <Input
                        id="image"
                        type="url"
                        value={formData.image}
                        onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                        placeholder="https://example.com/image.jpg"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="brand_name">Brand Name</Label>
                      <Input
                        id="brand_name"
                        value={formData.brand_name}
                        onChange={(e) => setFormData({ ...formData, brand_name: e.target.value })}
                        placeholder="Brand name"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="status">Status *</Label>
                    <Select
                      value={formData.status}
                      onValueChange={(value) => setFormData({ ...formData, status: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex gap-4">
                    <Button
                      type="submit"
                      disabled={loading}
                      className="flex-1"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        isEditMode ? 'Update Product' : 'Create Product'
                      )}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => navigate('/admin/products')}
                      disabled={loading}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
        </CardContent>
      </Card>
      </div>
    </AdminLayout>
  );
};

export default ProductForm;
