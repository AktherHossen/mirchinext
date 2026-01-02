import { useState } from 'react';
import { ChevronDown, ChevronRight, X, Tag, TrendingUp, Loader2 } from 'lucide-react';
import { Button } from './ui/button';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';
import { useStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { Link } from 'react-router-dom';
import { usePrefetchCategory, useAllCategories } from '@/hooks/useCategory';
import { usePrefetchSubcategory } from '@/hooks/useSubcategory';
import { getCategoryIcon } from '@/lib/categoryIcons';

export const Sidebar = () => {
  const { isSidebarOpen, setSidebarOpen } = useStore();
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const prefetchCategory = usePrefetchCategory();
  const prefetchSubcategory = usePrefetchSubcategory();
  
  // Fetch categories and subcategories from database
  const { data: categoriesData, isLoading, error } = useAllCategories();
  
  // Transform database data to match component structure
  const categories = categoriesData?.map((category) => ({
    name: category.name,
    icon: getCategoryIcon(category.name, category.icon),
    subCategories: category.subcategories?.map((sub) => sub.name) || [],
  })) || [];

  const toggleCategory = (categoryName: string) => {
    setExpandedCategory(expandedCategory === categoryName ? null : categoryName);
  };

  const handleCategoryHover = (categoryName: string) => {
    prefetchCategory(categoryName);
  };

  const handleSubcategoryHover = (categoryName: string, subcategoryName: string) => {
    prefetchSubcategory(categoryName, subcategoryName);
  };

  return (
    <>
      {/* Overlay for mobile */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-0 z-50 h-screen w-72 border-r bg-background transition-transform duration-300 lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] lg:translate-x-0",
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-full flex-col">
          {/* Close Button for Mobile */}
          <div className="flex items-center justify-end p-4 border-b lg:hidden">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          <ScrollArea className="flex-1">
            <div className="p-4 space-y-4">
              {/* Special Sections */}
              <div className="space-y-1">
                <Link to="/offers">
                  <Button variant="ghost" className="w-full justify-start gap-2 text-secondary hover:text-secondary hover:bg-secondary/10">
                    <Tag className="h-4 w-4" />
                    Offers & Deals
                  </Button>
                </Link>
                <Link to="/best-sellers">
                  <Button variant="ghost" className="w-full justify-start gap-2">
                    <TrendingUp className="h-4 w-4" />
                    Best Sellers
                  </Button>
                </Link>
              </div>

              <Separator />

              {/* Categories */}
              <div className="space-y-1">
                <h3 className="mb-2 px-2 text-sm font-semibold text-muted-foreground">
                  Categories
                </h3>
                {isLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  </div>
                ) : error ? (
                  <div className="px-2 py-4 text-sm text-destructive">
                    Failed to load categories
                  </div>
                ) : categories.length === 0 ? (
                  <div className="px-2 py-4 text-sm text-muted-foreground">
                    No categories available
                  </div>
                ) : (
                  categories.map((category) => (
                    <div key={category.name}>
                      <div className="flex items-center w-full">
                        <Link
                          to={`/category/${encodeURIComponent(category.name)}`}
                          className="flex-1"
                          onClick={() => setSidebarOpen(false)}
                          onMouseEnter={() => handleCategoryHover(category.name)}
                        >
                          <Button
                            variant="ghost"
                            className="w-full justify-start"
                          >
                            <span className="flex items-center gap-2">
                              <span>{category.icon}</span>
                              <span className="text-sm">{category.name}</span>
                            </span>
                          </Button>
                        </Link>
                        {category.subCategories.length > 0 && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={(e) => {
                              e.preventDefault();
                              toggleCategory(category.name);
                            }}
                          >
                            {expandedCategory === category.name ? (
                              <ChevronDown className="h-4 w-4" />
                            ) : (
                              <ChevronRight className="h-4 w-4" />
                            )}
                          </Button>
                        )}
                      </div>
                      
                      {expandedCategory === category.name && category.subCategories.length > 0 && (
                        <div className="ml-6 mt-1 space-y-1">
                          {category.subCategories.map((sub) => (
                            <Link
                              key={sub}
                              to={`/category/${encodeURIComponent(category.name)}/${encodeURIComponent(sub)}`}
                              onMouseEnter={() => handleSubcategoryHover(category.name, sub)}
                            >
                              <Button
                                variant="ghost"
                                className="w-full justify-start text-sm font-normal hover:text-primary"
                                onClick={() => setSidebarOpen(false)}
                              >
                                {sub}
                              </Button>
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </ScrollArea>
        </div>
      </aside>
    </>
  );
};
