import { useState, useMemo } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Upload, 
  FileSpreadsheet, 
  Loader2, 
  AlertCircle, 
  Plus,
  Edit,
  Trash2,
  ArrowUp,
  ArrowDown,
  ImageIcon,
  Search,
  ChevronRight,
  GripVertical
} from 'lucide-react';
import { supabase, getCurrentUser } from '@/lib/supabase';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import { useAllCategories, CategoryData, SubcategoryData, useCategorySubcategories } from '@/hooks/useCategory';

interface ParsedSubcategory {
  category: string;
  subcategory: string;
  display_order?: number;
  category_icon?: string;
}

// Sortable Category Item Component
const SortableCategoryItem = ({ 
  category, 
  isSelected, 
  onSelect, 
  onIconEdit, 
  onEdit, 
  onDelete 
}: { 
  category: CategoryData; 
  isSelected: boolean;
  onSelect: () => void;
  onIconEdit: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: category.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={onSelect}
      className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
        isSelected
          ? 'bg-primary text-primary-foreground'
          : 'hover:bg-muted'
      } ${isDragging ? 'z-50' : ''}`}
    >
      <div
        {...attributes}
        {...listeners}
        className="flex items-center justify-center w-6 h-6 cursor-grab active:cursor-grabbing touch-none hover:bg-muted/50 rounded"
      >
        <GripVertical className="h-4 w-4 opacity-50" />
      </div>
      <span className="text-2xl">{category.icon || '📦'}</span>
      <div className="flex-1 min-w-0">
        <h3 className="font-semibold truncate">{category.name}</h3>
        <p className={`text-xs ${isSelected ? 'text-primary-foreground/80' : 'text-muted-foreground'}`}>
          {category.subcategories?.length || 0} subcategories
        </p>
      </div>
      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={onIconEdit}
        >
          <ImageIcon className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={onEdit}
        >
          <Edit className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={onDelete}
        >
          <Trash2 className="h-4 w-4 text-destructive" />
        </Button>
      </div>
      {isSelected && <ChevronRight className="h-5 w-5" />}
    </div>
  );
};

// Sortable Subcategory Item Component
const SortableSubcategoryItem = ({
  subcategory,
  onEdit,
  onDelete,
}: {
  subcategory: SubcategoryData;
  onEdit: () => void;
  onDelete: () => void;
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: subcategory.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-2 p-3 bg-muted rounded-lg ${isDragging ? 'z-50' : ''}`}
    >
      <div
        {...attributes}
        {...listeners}
        className="flex items-center justify-center w-6 h-6 cursor-grab active:cursor-grabbing touch-none hover:bg-muted/50 rounded"
      >
        <GripVertical className="h-4 w-4 opacity-50" />
      </div>
      <div className="flex items-center gap-3 flex-1 min-w-0">
        {subcategory.image ? (
          <img
            src={subcategory.image}
            alt={subcategory.name}
            className="w-10 h-10 object-cover rounded border flex-shrink-0"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        ) : (
          <div className="w-10 h-10 rounded border bg-background flex items-center justify-center flex-shrink-0">
            <ImageIcon className="h-4 w-4 text-muted-foreground" />
          </div>
        )}
        <span className="text-sm font-medium truncate">{subcategory.name}</span>
      </div>
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={onEdit}
        >
          <Edit className="h-3 w-3" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={onDelete}
        >
          <Trash2 className="h-3 w-3 text-destructive" />
        </Button>
      </div>
    </div>
  );
};

const Categories = () => {
  const queryClient = useQueryClient();
  const { data: categories, isLoading, refetch, error: categoriesError } = useAllCategories();
  const [file, setFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<ParsedSubcategory[]>([]);
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  // Search and selection states
  const [categorySearchTerm, setCategorySearchTerm] = useState('');
  const [subcategorySearchTerm, setSubcategorySearchTerm] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);

  // Category management states
  const [addCategoryOpen, setAddCategoryOpen] = useState(false);
  const [editCategoryOpen, setEditCategoryOpen] = useState(false);
  const [deleteCategoryOpen, setDeleteCategoryOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<CategoryData | null>(null);
  const [categoryName, setCategoryName] = useState('');
  const [categoryIcon, setCategoryIcon] = useState('');
  const [categorySaving, setCategorySaving] = useState(false);
  const [iconEditOpen, setIconEditOpen] = useState(false);
  const [iconEditCategoryId, setIconEditCategoryId] = useState('');
  const [iconEditValue, setIconEditValue] = useState('');
  const [categoryBannerImageFile, setCategoryBannerImageFile] = useState<File | null>(null);
  const [categoryBannerImagePreview, setCategoryBannerImagePreview] = useState<string>('');
  const [categoryBannerImageUrl, setCategoryBannerImageUrl] = useState<string>('');

  // Subcategory management states
  const [addSubcategoryOpen, setAddSubcategoryOpen] = useState(false);
  const [editSubcategoryOpen, setEditSubcategoryOpen] = useState(false);
  const [deleteSubcategoryOpen, setDeleteSubcategoryOpen] = useState(false);
  const [selectedSubcategory, setSelectedSubcategory] = useState<SubcategoryData | null>(null);
  const [subcategoryName, setSubcategoryName] = useState('');
  const [subcategoryCategoryId, setSubcategoryCategoryId] = useState('');
  const [subcategorySaving, setSubcategorySaving] = useState(false);
  const [subcategoryImageFile, setSubcategoryImageFile] = useState<File | null>(null);
  const [subcategoryImagePreview, setSubcategoryImagePreview] = useState<string>('');
  const [subcategoryImageUrl, setSubcategoryImageUrl] = useState<string>('');

  // Fetch subcategories for selected category (lazy loading)
  const { data: selectedSubcategories, isLoading: isLoadingSubcategories, refetch: refetchSubcategories } = useCategorySubcategories(selectedCategoryId);

  // Get the selected category object
  const selectedCategoryObj = useMemo(() => {
    if (!selectedCategoryId || !categories) return null;
    return categories.find(cat => cat.id === selectedCategoryId) || null;
  }, [selectedCategoryId, categories]);

  const refreshData = async () => {
    queryClient.invalidateQueries({ queryKey: ['all-categories'] });
    queryClient.invalidateQueries({ queryKey: ['category'] });
    queryClient.invalidateQueries({ queryKey: ['category-subcategories'] });
    await refetch();
    if (selectedCategoryId) {
      await refetchSubcategories();
    }
  };

  // Filter categories by search term
  const filteredCategories = useMemo(() => {
    if (!categories) return [];
    if (!categorySearchTerm.trim()) return categories;
    const searchLower = categorySearchTerm.toLowerCase();
    return categories.filter(cat => 
      cat.name.toLowerCase().includes(searchLower) ||
      cat.icon?.toLowerCase().includes(searchLower)
    );
  }, [categories, categorySearchTerm]);

  // Filter subcategories by search term
  const filteredSubcategories = useMemo(() => {
    const subs = selectedSubcategories || [];
    if (!Array.isArray(subs) || subs.length === 0) return [];
    if (!subcategorySearchTerm.trim()) return subs;
    const searchLower = subcategorySearchTerm.toLowerCase();
    return subs.filter(sub => 
      sub?.name?.toLowerCase().includes(searchLower)
    );
  }, [selectedSubcategories, subcategorySearchTerm]);

  // Handle category selection
  const handleCategorySelect = (categoryId: string) => {
    setSelectedCategoryId(categoryId);
    setSubcategorySearchTerm(''); // Clear subcategory search when switching categories
  };

  // Drag and drop sensors
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Recalculate display_order sequentially (0, 1, 2, 3...)
  const recalculateDisplayOrder = <T extends { id: string }>(items: T[]): (T & { display_order: number })[] => {
    return items.map((item, index) => ({
      ...item,
      display_order: index,
    }));
  };

  // Handle category drag end
  const handleCategoryDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || !categories) return;
    if (active.id === over.id) return;

    const oldIndex = categories.findIndex((cat) => cat.id === active.id);
    const newIndex = categories.findIndex((cat) => cat.id === over.id);

    if (oldIndex === -1 || newIndex === -1) return;

    // Reorder the array
    const newCategories = arrayMove(categories, oldIndex, newIndex);
    
    // Recalculate display_order sequentially
    const updatedCategories = recalculateDisplayOrder(newCategories);

    try {
      // Batch update all categories with new display_order values
      const updatePromises = updatedCategories.map((cat) =>
        supabase
          .from('categories')
          .update({ display_order: cat.display_order })
          .eq('id', cat.id)
      );

      const results = await Promise.all(updatePromises);
      
      // Check for errors
      const errors = results.filter((result) => result.error);
      if (errors.length > 0) {
        throw errors[0].error;
      }

      toast.success('Category order updated');
      await refreshData();
    } catch (error: any) {
      console.error('Error reordering categories:', error);
      toast.error(`Error reordering categories: ${error.message || 'Unknown error'}`);
    }
  };

  // Handle subcategory drag end
  const handleSubcategoryDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || !selectedSubcategories || !selectedCategoryId) return;
    if (active.id === over.id) return;

    const oldIndex = selectedSubcategories.findIndex((sub) => sub.id === active.id);
    const newIndex = selectedSubcategories.findIndex((sub) => sub.id === over.id);

    if (oldIndex === -1 || newIndex === -1) return;

    // Reorder the array
    const newSubcategories = arrayMove(selectedSubcategories, oldIndex, newIndex);
    
    // Recalculate display_order sequentially
    const updatedSubcategories = recalculateDisplayOrder(newSubcategories);

    try {
      // Batch update all subcategories with new display_order values
      const updatePromises = updatedSubcategories.map((sub) =>
        supabase
          .from('subcategories')
          .update({ display_order: sub.display_order })
          .eq('id', sub.id)
      );

      const results = await Promise.all(updatePromises);
      
      // Check for errors
      const errors = results.filter((result) => result.error);
      if (errors.length > 0) {
        throw errors[0].error;
      }

      toast.success('Subcategory order updated');
      await refreshData();
    } catch (error: any) {
      console.error('Error reordering subcategories:', error);
      toast.error(`Error reordering subcategories: ${error.message || 'Unknown error'}`);
    }
  };

  // Category CRUD operations
  const handleAddCategory = async () => {
    if (!categoryName.trim()) {
      toast.error('Category name is required');
      return;
    }

    try {
      setCategorySaving(true);
      const { error } = await supabase
        .from('categories')
        .insert({
          name: categoryName.trim(),
          icon: categoryIcon.trim() || null,
        });

      if (error) {
        if (error.code === '23505') {
          toast.error('A category with this name already exists');
        } else {
          throw error;
        }
        return;
      }

      toast.success('Category added successfully');
      setAddCategoryOpen(false);
      setCategoryName('');
      setCategoryIcon('');
      await refreshData();
    } catch (error: any) {
      console.error('Error adding category:', error);
      toast.error(`Error adding category: ${error.message}`);
    } finally {
      setCategorySaving(false);
    }
  };

  const handleEditCategory = async () => {
    if (!selectedCategory || !categoryName.trim()) {
      toast.error('Category name is required');
      return;
    }

    try {
      setCategorySaving(true);
      
      // Handle banner image upload
      let bannerImageUrl = categoryBannerImageUrl?.trim() || '';
      
      if (categoryBannerImageFile) {
        console.log('Uploading banner image file for category...');
        const uploadedUrl = await uploadCategoryBannerImage(categoryBannerImageFile, selectedCategory.id);
        if (uploadedUrl) {
          bannerImageUrl = uploadedUrl;
        } else if (!categoryBannerImageUrl) {
          // If upload failed and no existing URL, keep existing banner image
          bannerImageUrl = selectedCategory.banner_image || '';
          toast.warning('Category updated but banner image upload failed. You can try again later.');
        }
      } else if (!categoryBannerImageUrl && selectedCategory.banner_image) {
        // Keep existing banner image if no new file and no URL provided
        bannerImageUrl = selectedCategory.banner_image;
      }

      // If we uploaded a temp file, rename it now that we have the category ID
      if (categoryBannerImageFile && bannerImageUrl && bannerImageUrl.includes('temp-')) {
        const fileExt = categoryBannerImageFile.name.split('.').pop();
        const newFileName = `category-banners/${selectedCategory.id}-${Date.now()}.${fileExt}`;
        const oldPath = bannerImageUrl.split('/').pop();
        // Note: Supabase doesn't have a rename method, so we'd need to re-upload
        // For now, we'll just use the temp filename
      }

      const { error } = await supabase
        .from('categories')
        .update({
          name: categoryName.trim(),
          icon: categoryIcon.trim() || null,
          banner_image: bannerImageUrl || null,
        })
        .eq('id', selectedCategory.id);

      if (error) {
        if (error.code === '23505') {
          toast.error('A category with this name already exists');
        } else {
          throw error;
        }
        return;
      }

      toast.success('Category updated successfully');
      setEditCategoryOpen(false);
      setSelectedCategory(null);
      setCategoryName('');
      setCategoryIcon('');
      setCategoryBannerImageFile(null);
      setCategoryBannerImagePreview('');
      setCategoryBannerImageUrl('');
      await refreshData();
    } catch (error: any) {
      console.error('Error updating category:', error);
      toast.error(`Error updating category: ${error.message}`);
    } finally {
      setCategorySaving(false);
    }
  };

  const handleDeleteCategory = async () => {
    if (!selectedCategory) return;

    try {
      const { error } = await supabase
        .from('categories')
        .delete()
        .eq('id', selectedCategory.id);

      if (error) throw error;

      toast.success('Category deleted successfully');
      setDeleteCategoryOpen(false);
      setSelectedCategory(null);
      setSelectedCategoryId(null); // Clear selection if deleted category was selected
      await refreshData();
    } catch (error: any) {
      console.error('Error deleting category:', error);
      toast.error(`Error deleting category: ${error.message}`);
    }
  };

  const openEditCategory = (category: CategoryData) => {
    setSelectedCategory(category);
    setCategoryName(category.name);
    setCategoryIcon(category.icon || '');
    setCategoryBannerImageUrl(category.banner_image || '');
    setCategoryBannerImagePreview(category.banner_image || '');
    setCategoryBannerImageFile(null);
    setEditCategoryOpen(true);
  };

  const handleCategoryBannerImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size should be less than 5MB');
      return;
    }

    setCategoryBannerImageFile(file);

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setCategoryBannerImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const openDeleteCategory = (category: CategoryData) => {
    setSelectedCategory(category);
    setDeleteCategoryOpen(true);
  };

  const handleReorderCategory = async (categoryId: string, direction: 'up' | 'down') => {
    if (!categories || categories.length < 2) return;

    const currentIndex = categories.findIndex(cat => cat.id === categoryId);
    if (currentIndex === -1) return;

    const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    if (targetIndex < 0 || targetIndex >= categories.length) return;

    const currentCategory = categories[currentIndex];
    const targetCategory = categories[targetIndex];

    try {
      // Calculate new display_order values based on index (spaced by 10 for flexibility)
      // This ensures unique values even if current display_orders are the same
      const newCurrentOrder = targetIndex * 10;
      const newTargetOrder = currentIndex * 10;

      // Update current category
      const { error: error1 } = await supabase
        .from('categories')
        .update({ display_order: newCurrentOrder })
        .eq('id', currentCategory.id);

      if (error1) {
        throw error1;
      }

      // Update target category
      const { error: error2 } = await supabase
        .from('categories')
        .update({ display_order: newTargetOrder })
        .eq('id', targetCategory.id);

      if (error2) {
        throw error2;
      }

      toast.success('Category order updated');
      await refreshData();
    } catch (error: any) {
      console.error('Error reordering category:', error);
      toast.error(`Error reordering category: ${error.message || 'Unknown error'}`);
    }
  };

  // Subcategory CRUD operations
  const handleAddSubcategory = async () => {
    if (!subcategoryName.trim()) {
      toast.error('Subcategory name is required');
      return;
    }
    if (!subcategoryCategoryId) {
      toast.error('Please select a category');
      return;
    }

    try {
      setSubcategorySaving(true);
      
      let imageUrl = subcategoryImageUrl?.trim() || '';
      
      // Upload image if file is selected
      if (subcategoryImageFile) {
        console.log('Uploading image file for new subcategory...');
        const uploadedUrl = await uploadSubcategoryImage(subcategoryImageFile);
        if (uploadedUrl) {
          imageUrl = uploadedUrl;
          console.log('Image URL set to:', imageUrl);
        } else if (!subcategoryImageUrl) {
          // If upload failed and no URL provided, continue without image
          toast.warning('Subcategory added but image upload failed. You can add an image later.');
        }
      }

      console.log('Saving subcategory with image URL:', imageUrl || 'null');
      const { data: newSubcategory, error } = await supabase
        .from('subcategories')
        .insert({
          category_id: subcategoryCategoryId,
          name: subcategoryName.trim(),
          image: imageUrl || null,
        })
        .select()
        .single();
      
      if (newSubcategory) {
        console.log('Subcategory saved:', newSubcategory);
        console.log('Image field value:', newSubcategory.image);
      }

      if (error) {
        if (error.code === '23505') {
          toast.error('A subcategory with this name already exists in this category');
        } else {
          throw error;
        }
        return;
      }

      // If we uploaded a temp file, rename it with the actual subcategory ID
      if (subcategoryImageFile && imageUrl && imageUrl.includes('temp-')) {
        const fileExt = subcategoryImageFile.name.split('.').pop();
        const newFileName = `subcategories/${newSubcategory.id}-${Date.now()}.${fileExt}`;
        const oldPath = imageUrl.split('/').pop();
        
        // Note: Supabase storage doesn't support rename directly, so we'd need to copy and delete
        // For now, we'll keep the temp name or you can implement a cleanup job
      }

      toast.success('Subcategory added successfully');
      setAddSubcategoryOpen(false);
      setSubcategoryName('');
      setSubcategoryCategoryId('');
      setSubcategoryImageFile(null);
      setSubcategoryImagePreview('');
      setSubcategoryImageUrl('');
      await refreshData();
    } catch (error: any) {
      console.error('Error adding subcategory:', error);
      toast.error(`Error adding subcategory: ${error.message}`);
    } finally {
      setSubcategorySaving(false);
    }
  };

  const handleEditSubcategory = async () => {
    if (!selectedSubcategory || !subcategoryName.trim()) {
      toast.error('Subcategory name is required');
      return;
    }
    if (!subcategoryCategoryId) {
      toast.error('Please select a category');
      return;
    }

    try {
      setSubcategorySaving(true);
      
      let imageUrl = subcategoryImageUrl?.trim() || '';
      
      // Upload image if file is selected
      if (subcategoryImageFile) {
        console.log('Uploading image file for existing subcategory...');
        const uploadedUrl = await uploadSubcategoryImage(subcategoryImageFile, selectedSubcategory.id);
        if (uploadedUrl) {
          imageUrl = uploadedUrl;
          console.log('Image URL set to:', imageUrl);
        } else if (!subcategoryImageUrl) {
          // If upload failed and no URL provided, keep existing image
          imageUrl = selectedSubcategory.image || '';
          console.log('Keeping existing image:', imageUrl);
        }
      }

      console.log('Updating subcategory with image URL:', imageUrl || 'null');
      const { data: updatedData, error } = await supabase
        .from('subcategories')
        .update({
          category_id: subcategoryCategoryId,
          name: subcategoryName.trim(),
          image: imageUrl || null,
        })
        .eq('id', selectedSubcategory.id)
        .select()
        .single();
      
      if (updatedData) {
        console.log('Subcategory updated:', updatedData);
        console.log('Image field value:', updatedData.image);
      }

      if (error) {
        if (error.code === '23505') {
          toast.error('A subcategory with this name already exists in this category');
        } else {
          throw error;
        }
        return;
      }

      toast.success('Subcategory updated successfully');
      setEditSubcategoryOpen(false);
      setSelectedSubcategory(null);
      setSubcategoryName('');
      setSubcategoryCategoryId('');
      setSubcategoryImageFile(null);
      setSubcategoryImagePreview('');
      setSubcategoryImageUrl('');
      await refreshData();
    } catch (error: any) {
      console.error('Error updating subcategory:', error);
      toast.error(`Error updating subcategory: ${error.message}`);
    } finally {
      setSubcategorySaving(false);
    }
  };

  const handleDeleteSubcategory = async () => {
    if (!selectedSubcategory) return;

    try {
      const { error } = await supabase
        .from('subcategories')
        .delete()
        .eq('id', selectedSubcategory.id);

      if (error) throw error;

      toast.success('Subcategory deleted successfully');
      setDeleteSubcategoryOpen(false);
      setSelectedSubcategory(null);
      await refreshData();
    } catch (error: any) {
      console.error('Error deleting subcategory:', error);
      toast.error(`Error deleting subcategory: ${error.message}`);
    }
  };

  // Upload category banner image to Supabase storage
  const uploadCategoryBannerImage = async (file: File, categoryId?: string): Promise<string | null> => {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = categoryId 
        ? `category-banners/${categoryId}-${Date.now()}.${fileExt}`
        : `category-banners/temp-${Date.now()}.${fileExt}`;
      
      console.log('Uploading category banner image:', fileName, 'Size:', file.size);
      
      // Upload to Supabase storage (using 'product-images' bucket)
      const { data, error } = await supabase.storage
        .from('product-images')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (error) {
        console.error('Error uploading category banner image:', error);
        // Check if it's a permissions error
        if (error.message?.includes('new row violates row-level security') || error.message?.includes('permission denied')) {
          toast.error('Storage permission error. Please check bucket permissions in Supabase.');
        } else {
          toast.error(`Upload failed: ${error.message}`);
        }
        return null;
      }

      if (!data) {
        console.error('Upload succeeded but no data returned');
        toast.error('Upload failed: No data returned');
        return null;
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('product-images')
        .getPublicUrl(data.path);

      console.log('Category banner image uploaded successfully. URL:', publicUrl);
      return publicUrl;
    } catch (error: any) {
      console.error('Error uploading category banner image:', error);
      toast.error(`Failed to upload image: ${error.message || 'Unknown error'}`);
      return null;
    }
  };

  // Upload subcategory image to Supabase storage
  const uploadSubcategoryImage = async (file: File, subcategoryId?: string): Promise<string | null> => {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = subcategoryId 
        ? `subcategories/${subcategoryId}-${Date.now()}.${fileExt}`
        : `subcategories/temp-${Date.now()}.${fileExt}`;
      
      console.log('Uploading image:', fileName, 'Size:', file.size);
      
      // Upload to Supabase storage (using 'product-images' bucket)
      const { data, error } = await supabase.storage
        .from('product-images')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (error) {
        console.error('Error uploading image:', error);
        // Check if it's a permissions error
        if (error.message?.includes('new row violates row-level security') || error.message?.includes('permission denied')) {
          toast.error('Storage permission error. Please check bucket permissions in Supabase.');
        } else {
          toast.error(`Upload failed: ${error.message}`);
        }
        return null;
      }

      if (!data) {
        console.error('Upload succeeded but no data returned');
        toast.error('Upload failed: No data returned');
        return null;
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('product-images')
        .getPublicUrl(data.path);

      console.log('Image uploaded successfully. URL:', publicUrl);
      return publicUrl;
    } catch (error: any) {
      console.error('Error uploading subcategory image:', error);
      toast.error(`Failed to upload image: ${error.message || 'Unknown error'}`);
      return null;
    }
  };

  const handleSubcategoryImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5MB');
      return;
    }

    setSubcategoryImageFile(file);
    
    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setSubcategoryImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const openEditSubcategory = (subcategory: SubcategoryData, categoryId: string) => {
    setSelectedSubcategory(subcategory);
    setSubcategoryName(subcategory.name);
    setSubcategoryCategoryId(categoryId);
    setSubcategoryImageUrl(subcategory.image || '');
    setSubcategoryImagePreview(subcategory.image || '');
    setSubcategoryImageFile(null);
    setEditSubcategoryOpen(true);
  };

  const openDeleteSubcategory = (subcategory: SubcategoryData) => {
    setSelectedSubcategory(subcategory);
    setDeleteSubcategoryOpen(true);
  };

  const handleReorderSubcategory = async (categoryId: string, subcategoryId: string, direction: 'up' | 'down') => {
    if (!selectedSubcategories || selectedSubcategories.length < 2) return;

    const currentIndex = selectedSubcategories.findIndex(sub => sub.id === subcategoryId);
    if (currentIndex === -1) return;

    const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    if (targetIndex < 0 || targetIndex >= selectedSubcategories.length) return;

    const currentSubcategory = selectedSubcategories[currentIndex];
    const targetSubcategory = selectedSubcategories[targetIndex];

    try {
      // Calculate new display_order values based on index (spaced by 10 for flexibility)
      // This ensures unique values even if current display_orders are the same
      const newCurrentOrder = targetIndex * 10;
      const newTargetOrder = currentIndex * 10;

      // Update current subcategory
      const { error: error1 } = await supabase
        .from('subcategories')
        .update({ display_order: newCurrentOrder })
        .eq('id', currentSubcategory.id);

      if (error1) {
        throw error1;
      }

      // Update target subcategory
      const { error: error2 } = await supabase
        .from('subcategories')
        .update({ display_order: newTargetOrder })
        .eq('id', targetSubcategory.id);

      if (error2) {
        throw error2;
      }

      toast.success('Subcategory order updated');
      await refreshData();
    } catch (error: any) {
      console.error('Error reordering subcategory:', error);
      toast.error(`Error reordering subcategory: ${error.message || 'Unknown error'}`);
    }
  };

  const handleChangeCategoryIcon = async () => {
    if (!iconEditCategoryId) return;

    try {
      const { error } = await supabase
        .from('categories')
        .update({ icon: iconEditValue.trim() || null })
        .eq('id', iconEditCategoryId);

      if (error) throw error;

      toast.success('Category icon updated');
      setIconEditOpen(false);
      setIconEditCategoryId('');
      setIconEditValue('');
      await refreshData();
    } catch (error: any) {
      console.error('Error updating category icon:', error);
      toast.error(`Error updating icon: ${error.message}`);
    }
  };

  const openIconEdit = (category: CategoryData) => {
    setIconEditCategoryId(category.id);
    setIconEditValue(category.icon || '');
    setIconEditOpen(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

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

      const subcategories: ParsedSubcategory[] = jsonData.map((row: any, index: number) => {
        try {
          let categoryPath = row['Category Path'] || 
                            row['category_path'] ||
                            row['Category > Subcategory'] || 
                            row['category > subcategory'] ||
                            row['Category'] || 
                            row['category'] || 
                            row['Subcategory'] ||
                            row['subcategory'] ||
                            '';
          
          categoryPath = String(categoryPath || '').trim();
          
          let category = '';
          let subcategory = '';
          
          if (categoryPath && categoryPath.includes('>')) {
            const parts = categoryPath.split('>').map((p: string) => p.trim());
            category = parts[0] || '';
            subcategory = parts[1] || '';
          } else if (categoryPath) {
            category = row['Category'] || row['category'] || '';
            subcategory = row['Subcategory'] || row['subcategory'] || row['Sub Category'] || row['sub_category'] || '';
            if (!category && categoryPath) {
              category = categoryPath;
            }
          } else {
            category = row['Category'] || row['category'] || '';
            subcategory = row['Subcategory'] || row['subcategory'] || row['Sub Category'] || row['sub_category'] || '';
          }
          
          const displayOrder = row['Display Order'] || row['display_order'] || row['Order'] || row['order'];
          const categoryIcon = row['Icon'] || row['icon'] || row['Category Icon'] || row['category_icon'] || '';

          return {
            category: String(category).trim(),
            subcategory: String(subcategory).trim(),
            display_order: displayOrder ? parseInt(String(displayOrder), 10) : undefined,
            category_icon: String(categoryIcon).trim() || undefined,
          };
        } catch (err) {
          console.error(`Error parsing row ${index}:`, err);
          return null;
        }
      }).filter((item: ParsedSubcategory | null): item is ParsedSubcategory => 
        item !== null && !!item.category && !!item.subcategory
      );

      if (subcategories.length === 0) {
        toast.error('No valid subcategories found in the Excel file. Please use format: "Category > Subcategory" (e.g., "Rice > Basmati Rice")');
        setLoading(false);
        return;
      }

      setParsedData(subcategories);
      toast.success(`Parsed ${subcategories.length} subcategories from Excel file`);
    } catch (error: any) {
      console.error('Error parsing Excel file:', error);
      toast.error(`Error parsing Excel file: ${error.message}`);
      setErrors([error.message]);
    } finally {
      setLoading(false);
    }
  };

  const handleImport = async () => {
    if (parsedData.length === 0) {
      toast.error('No data to import');
      return;
    }

    try {
      setImporting(true);
      setErrors([]);
      const user = await getCurrentUser();

      if (!user) {
        toast.error('You must be logged in to import subcategories');
        return;
      }

      const importErrors: string[] = [];
      const categoryMap = new Map<string, string>();

      const uniqueCategories = new Set<string>();
      parsedData.forEach((item) => {
        if (item.category) {
          uniqueCategories.add(item.category);
        }
      });

      for (const categoryName of uniqueCategories) {
        try {
          const { data: existingCategory, error: fetchError } = await supabase
            .from('categories')
            .select('id, icon')
            .eq('name', categoryName)
            .single();

          if (fetchError && fetchError.code !== 'PGRST116') {
            throw fetchError;
          }

          if (existingCategory) {
            categoryMap.set(categoryName, existingCategory.id);
            
            const parsedItem = parsedData.find(item => item.category === categoryName);
            if (parsedItem?.category_icon && parsedItem.category_icon !== existingCategory.icon) {
              await supabase
                .from('categories')
                .update({ icon: parsedItem.category_icon })
                .eq('id', existingCategory.id);
            }
          } else {
            const parsedItem = parsedData.find(item => item.category === categoryName);
            const { data: newCategory, error: catError } = await supabase
              .from('categories')
              .insert({ 
                name: categoryName,
                icon: parsedItem?.category_icon || null
              })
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
          importErrors.push(`Error processing category "${categoryName}": ${err.message}`);
        }
      }

      let successCount = 0;
      let updateCount = 0;
      let skipCount = 0;

      for (const item of parsedData) {
        const categoryId = categoryMap.get(item.category);
        if (!categoryId) {
          importErrors.push(`Category "${item.category}" not found for subcategory "${item.subcategory}"`);
          continue;
        }

        try {
          const { data: existingSubcategory, error: fetchError } = await supabase
            .from('subcategories')
            .select('id')
            .eq('category_id', categoryId)
            .eq('name', item.subcategory)
            .single();

          if (fetchError && fetchError.code !== 'PGRST116') {
            throw fetchError;
          }

          if (existingSubcategory) {
            if (item.display_order !== undefined) {
              const { error: updateError } = await supabase
                .from('subcategories')
                .update({ display_order: item.display_order })
                .eq('id', existingSubcategory.id);

              if (updateError) {
                importErrors.push(`Failed to update subcategory "${item.subcategory}": ${updateError.message}`);
              } else {
                updateCount++;
              }
            } else {
              skipCount++;
            }
          } else {
            const { error: subError } = await supabase
              .from('subcategories')
              .insert({
                category_id: categoryId,
                name: item.subcategory,
                display_order: item.display_order || null
              });

            if (subError) {
              console.error(`Error creating subcategory "${item.subcategory}":`, subError);
              importErrors.push(`Failed to create subcategory "${item.subcategory}": ${subError.message}`);
            } else {
              successCount++;
            }
          }
        } catch (err: any) {
          console.error(`Error processing subcategory "${item.subcategory}":`, err);
          importErrors.push(`Error processing subcategory "${item.subcategory}": ${err.message}`);
        }
      }

      setErrors(importErrors);
      refreshData();

      const totalProcessed = successCount + updateCount;
      if (totalProcessed > 0) {
        toast.success(
          `Import completed! ${successCount} new subcategories added, ${updateCount} updated, ${skipCount} skipped.`
        );
      } else {
        toast.warning('No subcategories were imported. Please check the errors below.');
      }

      if (importErrors.length > 0) {
        toast.error(`${importErrors.length} error(s) occurred during import`);
      }

      setParsedData([]);
      setFile(null);
    } catch (error: any) {
      console.error('Error importing subcategories:', error);
      toast.error(`Error importing subcategories: ${error.message}`);
      setErrors([error.message]);
    } finally {
      setImporting(false);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Categories & Subcategories</h1>
            <p className="text-muted-foreground">Manage product categories and subcategories</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => setAddCategoryOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Category
            </Button>
            <Button variant="outline" onClick={() => setAddSubcategoryOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Subcategory
            </Button>
          </div>
        </div>

        {/* Import Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5" />
              Import Subcategories from Excel
            </CardTitle>
            <CardDescription>
              Upload an Excel file (.xlsx, .xls, or .csv) with format: &quot;Category &gt; Subcategory&quot; in a single column (e.g., &quot;Rice &gt; Basmati Rice&quot;). 
              Optional columns: Display Order, Icon
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <Input
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleFileChange}
                disabled={loading || importing}
                className="max-w-sm"
              />
              {loading && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Parsing file...</span>
                </div>
              )}
            </div>

            {parsedData.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">
                    Found {parsedData.length} subcategories to import
                  </p>
                  <Button onClick={handleImport} disabled={importing}>
                    {importing ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Importing...
                      </>
                    ) : (
                      <>
                        <Upload className="mr-2 h-4 w-4" />
                        Import Subcategories
                      </>
                    )}
                  </Button>
                </div>

                <div className="border rounded-lg max-h-96 overflow-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Category</TableHead>
                        <TableHead>Subcategory</TableHead>
                        <TableHead>Display Order</TableHead>
                        <TableHead>Icon</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {parsedData.map((item, index) => (
                        <TableRow key={index}>
                          <TableCell className="font-medium">{item.category}</TableCell>
                          <TableCell>{item.subcategory}</TableCell>
                          <TableCell>{item.display_order || '-'}</TableCell>
                          <TableCell>{item.category_icon || '-'}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}

            {errors.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-destructive">
                  <AlertCircle className="h-4 w-4" />
                  <span className="font-semibold">Import Errors ({errors.length})</span>
                </div>
                <div className="border border-destructive/20 rounded-lg p-4 bg-destructive/5 max-h-48 overflow-auto">
                  <ul className="space-y-1 text-sm">
                    {errors.map((error, index) => (
                      <li key={index} className="text-destructive">
                        • {error}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Current Categories & Subcategories - Two Panel Layout */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Current Categories & Subcategories</CardTitle>
                <CardDescription>
                  Manage all categories and their subcategories. Select a category to view and manage its subcategories.
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <Button onClick={() => setAddCategoryOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Category
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {categoriesError ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <AlertCircle className="h-12 w-12 text-destructive mb-4" />
                <h3 className="text-lg font-semibold mb-2">Error Loading Categories</h3>
                <p className="text-muted-foreground mb-4">
                  {categoriesError instanceof Error ? categoriesError.message : 'Failed to load categories'}
                </p>
                <Button onClick={() => refetch()}>Retry</Button>
              </div>
            ) : isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : !categories || categories.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <FileSpreadsheet className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Categories Found</h3>
                <p className="text-muted-foreground mb-4">
                  Add a category or import subcategories from an Excel file to get started.
                </p>
                <Button onClick={() => setAddCategoryOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Category
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-[600px]">
                {/* Left Panel - Categories */}
                <div className="flex flex-col border rounded-lg">
                  <div className="p-4 border-b">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        placeholder="Search categories..."
                        value={categorySearchTerm}
                        onChange={(e) => setCategorySearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>
                  <ScrollArea className="flex-1">
                    <DndContext
                      sensors={sensors}
                      collisionDetection={closestCenter}
                      onDragEnd={handleCategoryDragEnd}
                    >
                      <SortableContext
                        items={filteredCategories.map((cat) => cat.id)}
                        strategy={verticalListSortingStrategy}
                      >
                        <div className="p-2 space-y-1">
                          {filteredCategories.map((category) => (
                            <SortableCategoryItem
                              key={category.id}
                              category={category}
                              isSelected={selectedCategoryId === category.id}
                              onSelect={() => handleCategorySelect(category.id)}
                              onIconEdit={() => openIconEdit(category)}
                              onEdit={() => openEditCategory(category)}
                              onDelete={() => openDeleteCategory(category)}
                            />
                          ))}
                        </div>
                      </SortableContext>
                    </DndContext>
                  </ScrollArea>
                </div>

                {/* Right Panel - Subcategories */}
                <div className="flex flex-col border rounded-lg">
                  {selectedCategoryObj ? (
                    <>
                      <div className="p-4 border-b">
                        <div className="flex items-center justify-between mb-3">
                          <div>
                            <h3 className="font-semibold text-lg flex items-center gap-2">
                              <span>{selectedCategoryObj.icon || '📦'}</span>
                              {selectedCategoryObj.name}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              {selectedSubcategories?.length || 0} subcategories
                            </p>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSubcategoryCategoryId(selectedCategoryObj.id);
                              setAddSubcategoryOpen(true);
                            }}
                          >
                            <Plus className="mr-2 h-4 w-4" />
                            Add Subcategory
                          </Button>
                        </div>
                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            placeholder="Search subcategories..."
                            value={subcategorySearchTerm}
                            onChange={(e) => setSubcategorySearchTerm(e.target.value)}
                            className="pl-10"
                          />
                        </div>
                      </div>
                      <ScrollArea className="flex-1">
                        {isLoadingSubcategories ? (
                          <div className="flex items-center justify-center py-12">
                            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                          </div>
                        ) : filteredSubcategories.length === 0 ? (
                          <div className="flex flex-col items-center justify-center py-12 text-center px-4">
                            <ImageIcon className="h-12 w-12 text-muted-foreground mb-4" />
                            <h3 className="text-lg font-semibold mb-2">
                              {subcategorySearchTerm ? 'No Subcategories Found' : 'No Subcategories'}
                            </h3>
                            <p className="text-sm text-muted-foreground mb-4">
                              {subcategorySearchTerm
                                ? 'Try a different search term'
                                : 'Add subcategories to this category to get started'}
                            </p>
                            {!subcategorySearchTerm && (
                              <Button
                                variant="outline"
                                onClick={() => {
                                  setSubcategoryCategoryId(selectedCategoryObj.id);
                                  setAddSubcategoryOpen(true);
                                }}
                              >
                                <Plus className="mr-2 h-4 w-4" />
                                Add Subcategory
                              </Button>
                            )}
                          </div>
                        ) : (
                          <DndContext
                            sensors={sensors}
                            collisionDetection={closestCenter}
                            onDragEnd={handleSubcategoryDragEnd}
                          >
                            <SortableContext
                              items={filteredSubcategories.map((sub) => sub.id)}
                              strategy={verticalListSortingStrategy}
                            >
                              <div className="p-2 space-y-2">
                                {filteredSubcategories.map((subcategory) => (
                                  <SortableSubcategoryItem
                                    key={subcategory.id}
                                    subcategory={subcategory}
                                    onEdit={() => openEditSubcategory(subcategory, selectedCategoryObj.id)}
                                    onDelete={() => openDeleteSubcategory(subcategory)}
                                  />
                                ))}
                              </div>
                            </SortableContext>
                          </DndContext>
                        )}
                      </ScrollArea>
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full text-center px-4">
                      <ChevronRight className="h-16 w-16 text-muted-foreground mb-4 opacity-50" />
                      <h3 className="text-lg font-semibold mb-2">Select a Category</h3>
                      <p className="text-sm text-muted-foreground">
                        Choose a category from the left panel to view and manage its subcategories
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Add Category Dialog */}
      <Dialog open={addCategoryOpen} onOpenChange={setAddCategoryOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Category</DialogTitle>
            <DialogDescription>
              Create a new product category
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="category-name">Category Name *</Label>
              <Input
                id="category-name"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                placeholder="e.g., Rice"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="category-icon">Icon (Optional)</Label>
              <Input
                id="category-icon"
                value={categoryIcon}
                onChange={(e) => setCategoryIcon(e.target.value)}
                placeholder="e.g., 🍚 or rice-icon"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddCategoryOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddCategory} disabled={categorySaving}>
              {categorySaving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                'Add Category'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Category Dialog */}
      <Dialog open={editCategoryOpen} onOpenChange={(open) => {
        setEditCategoryOpen(open);
        if (!open) {
          // Reset form when dialog closes
          setSelectedCategory(null);
          setCategoryName('');
          setCategoryIcon('');
          setCategoryBannerImageFile(null);
          setCategoryBannerImagePreview('');
          setCategoryBannerImageUrl('');
        }
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Category</DialogTitle>
            <DialogDescription>
              Update category details
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-category-name">Category Name *</Label>
              <Input
                id="edit-category-name"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                placeholder="e.g., Rice"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-category-icon">Icon (Optional)</Label>
              <Input
                id="edit-category-icon"
                value={categoryIcon}
                onChange={(e) => setCategoryIcon(e.target.value)}
                placeholder="e.g., 🍚 or rice-icon"
              />
            </div>
            <div className="space-y-2">
              <div>
                <Label htmlFor="edit-category-banner-image">Category Banner Image</Label>
                <p className="text-xs text-muted-foreground mt-1">
                  Recommended size: 1200x400px or 1600x400px (wide banner format). Max file size: 5MB
                </p>
              </div>
              <Input
                type="file"
                id="edit-category-banner-image-file"
                accept="image/*"
                onChange={handleCategoryBannerImageChange}
                className="cursor-pointer"
              />
              {(categoryBannerImagePreview || selectedCategory?.banner_image) && (
                <div className="mt-2">
                  <img
                    src={categoryBannerImagePreview || selectedCategory?.banner_image}
                    alt="Banner preview"
                    className="w-full h-32 object-cover rounded-md border"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-2"
                    onClick={() => {
                      setCategoryBannerImageFile(null);
                      setCategoryBannerImagePreview('');
                      setCategoryBannerImageUrl('');
                    }}
                  >
                    Remove Image
                  </Button>
                </div>
              )}
              <Input
                id="edit-category-banner-image-url"
                value={categoryBannerImageUrl}
                onChange={(e) => {
                  setCategoryBannerImageUrl(e.target.value);
                  if (e.target.value && !categoryBannerImageFile) {
                    setCategoryBannerImagePreview(e.target.value);
                  }
                }}
                placeholder="Or enter image URL"
                className="mt-2"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditCategoryOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleEditCategory} disabled={categorySaving}>
              {categorySaving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Category Dialog */}
      <AlertDialog open={deleteCategoryOpen} onOpenChange={setDeleteCategoryOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Category</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &quot;{selectedCategory?.name}&quot;? This will also delete all subcategories under this category. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteCategory} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Add Subcategory Dialog */}
      <Dialog open={addSubcategoryOpen} onOpenChange={(open) => {
        setAddSubcategoryOpen(open);
        if (!open) {
          setSubcategoryImageFile(null);
          setSubcategoryImagePreview('');
          setSubcategoryImageUrl('');
        }
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Subcategory</DialogTitle>
            <DialogDescription>
              Create a new subcategory under a category
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="subcategory-category">Category *</Label>
              <Select
                value={subcategoryCategoryId || undefined}
                onValueChange={setSubcategoryCategoryId}
              >
                <SelectTrigger id="subcategory-category">
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {categories && categories.length > 0 ? (
                    categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="no-categories" disabled>
                      No categories available
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="subcategory-name">Subcategory Name *</Label>
              <Input
                id="subcategory-name"
                value={subcategoryName}
                onChange={(e) => setSubcategoryName(e.target.value)}
                placeholder="e.g., Basmati Rice"
              />
            </div>
            <div className="space-y-2">
              <div>
                <Label htmlFor="subcategory-image">Subcategory Image</Label>
                <p className="text-xs text-muted-foreground mt-1">
                  Recommended size: 400x400px or 600x600px (square format). Max file size: 5MB
                </p>
              </div>
              <Input
                id="subcategory-image-file"
                type="file"
                accept="image/*"
                onChange={handleSubcategoryImageChange}
                className="cursor-pointer"
              />
              {subcategoryImagePreview && (
                <div className="mt-2">
                  <img
                    src={subcategoryImagePreview}
                    alt="Preview"
                    className="w-32 h-32 object-cover rounded border"
                  />
                </div>
              )}
              <p className="text-xs text-muted-foreground mt-1">
                Or enter an image URL below
              </p>
              <Input
                id="subcategory-image-url"
                type="url"
                value={subcategoryImageUrl}
                onChange={(e) => setSubcategoryImageUrl(e.target.value)}
                placeholder="https://example.com/image.jpg"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setAddSubcategoryOpen(false);
              setSubcategoryImageFile(null);
              setSubcategoryImagePreview('');
              setSubcategoryImageUrl('');
            }}>
              Cancel
            </Button>
            <Button onClick={handleAddSubcategory} disabled={subcategorySaving}>
              {subcategorySaving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                'Add Subcategory'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Subcategory Dialog */}
      <Dialog open={editSubcategoryOpen} onOpenChange={(open) => {
        setEditSubcategoryOpen(open);
        if (!open) {
          setSubcategoryImageFile(null);
          setSubcategoryImagePreview('');
          setSubcategoryImageUrl('');
        }
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Subcategory</DialogTitle>
            <DialogDescription>
              Update subcategory details
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-subcategory-category">Category *</Label>
              <Select
                value={subcategoryCategoryId || undefined}
                onValueChange={setSubcategoryCategoryId}
              >
                <SelectTrigger id="edit-subcategory-category">
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {categories && categories.length > 0 ? (
                    categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="no-categories" disabled>
                      No categories available
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-subcategory-name">Subcategory Name *</Label>
              <Input
                id="edit-subcategory-name"
                value={subcategoryName}
                onChange={(e) => setSubcategoryName(e.target.value)}
                placeholder="e.g., Basmati Rice"
              />
            </div>
            <div className="space-y-2">
              <div>
                <Label htmlFor="edit-subcategory-image">Subcategory Image</Label>
                <p className="text-xs text-muted-foreground mt-1">
                  Recommended size: 400x400px or 600x600px (square format). Max file size: 5MB
                </p>
              </div>
              <Input
                id="edit-subcategory-image-file"
                type="file"
                accept="image/*"
                onChange={handleSubcategoryImageChange}
                className="cursor-pointer"
              />
              {(subcategoryImagePreview || selectedSubcategory?.image) && (
                <div className="mt-2">
                  <img
                    src={subcategoryImagePreview || selectedSubcategory?.image}
                    alt="Preview"
                    className="w-32 h-32 object-cover rounded border"
                  />
                </div>
              )}
              <p className="text-xs text-muted-foreground mt-1">
                Or enter an image URL below
              </p>
              <Input
                id="edit-subcategory-image-url"
                type="url"
                value={subcategoryImageUrl}
                onChange={(e) => {
                  setSubcategoryImageUrl(e.target.value);
                  if (e.target.value && !subcategoryImageFile) {
                    setSubcategoryImagePreview(e.target.value);
                  }
                }}
                placeholder="https://example.com/image.jpg"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setEditSubcategoryOpen(false);
              setSubcategoryImageFile(null);
              setSubcategoryImagePreview('');
              setSubcategoryImageUrl('');
            }}>
              Cancel
            </Button>
            <Button onClick={handleEditSubcategory} disabled={subcategorySaving}>
              {subcategorySaving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Subcategory Dialog */}
      <AlertDialog open={deleteSubcategoryOpen} onOpenChange={setDeleteSubcategoryOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Subcategory</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &quot;{selectedSubcategory?.name}&quot;? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteSubcategory} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Change Icon Dialog */}
      <Dialog open={iconEditOpen} onOpenChange={setIconEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change Category Icon</DialogTitle>
            <DialogDescription>
              Enter an emoji or icon identifier for this category
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="icon-input">Icon (Emoji or text)</Label>
              <Input
                id="icon-input"
                value={iconEditValue}
                onChange={(e) => setIconEditValue(e.target.value)}
                placeholder="e.g., 🍚 or rice-icon"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIconEditOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleChangeCategoryIcon}>
              Save Icon
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default Categories;
