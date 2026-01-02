import { Link } from 'react-router-dom';
import { Package, FolderOpen, Loader2 } from 'lucide-react';
import { useSearch } from '@/hooks/useSearch';
import { cn } from '@/lib/utils';
import { formatEuro } from '@/lib/utils';

interface SearchSuggestionsProps {
  query: string;
  onSelect?: () => void;
  className?: string;
}

export const SearchSuggestions = ({ query, onSelect, className }: SearchSuggestionsProps) => {
  const { data, isLoading } = useSearch(query, { products: 5, subcategories: 5 });

  // Don't show suggestions if query is empty
  if (!query.trim()) {
    return null;
  }

  const products = data?.products || [];
  const subcategories = data?.subcategories || [];
  const hasResults = products.length > 0 || subcategories.length > 0;

  // Don't render if no results and not loading
  if (!isLoading && !hasResults) {
    return null;
  }

  return (
    <div
      className={cn(
        'absolute top-full left-0 right-0 mt-1 bg-popover border rounded-md shadow-lg z-50 max-h-[400px] overflow-y-auto',
        className
      )}
      onClick={(e) => e.stopPropagation()}
    >
      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          <span className="ml-2 text-sm text-muted-foreground">Searching...</span>
        </div>
      ) : (
        <>
          {/* Subcategories Section */}
          {subcategories.length > 0 && (
            <div className="p-2">
              <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground uppercase">
                Subcategories
              </div>
              {subcategories.map((subcategory) => (
                <Link
                  key={subcategory.id}
                  to={`/category/${encodeURIComponent(subcategory.categoryName)}/${encodeURIComponent(subcategory.name)}`}
                  onClick={onSelect}
                  className="flex items-center gap-3 px-2 py-2 rounded-sm hover:bg-accent cursor-pointer group"
                >
                  <div className="flex-shrink-0 w-8 h-8 rounded bg-muted flex items-center justify-center">
                    <FolderOpen className="h-4 w-4 text-muted-foreground group-hover:text-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{subcategory.name}</div>
                    <div className="text-xs text-muted-foreground truncate">
                      {subcategory.categoryName}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {/* Products Section */}
          {products.length > 0 && (
            <div className={cn('p-2', subcategories.length > 0 && 'border-t')}>
              <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground uppercase">
                Products
              </div>
              {products.map((product) => (
                <Link
                  key={product.id}
                  to={`/product/${product.id}`}
                  onClick={onSelect}
                  className="flex items-center gap-3 px-2 py-2 rounded-sm hover:bg-accent cursor-pointer group"
                >
                  <div className="flex-shrink-0 w-12 h-12 rounded bg-muted overflow-hidden">
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Package className="h-5 w-5 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{product.name}</div>
                    <div className="text-xs font-semibold text-primary">
                      {formatEuro(product.price)}
                      {product.originalPrice && product.originalPrice > product.price && (
                        <span className="ml-1 text-muted-foreground line-through">
                          {formatEuro(product.originalPrice)}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {/* View All Results Link */}
          {(products.length > 0 || subcategories.length > 0) && (
            <div className="border-t p-2">
              <Link
                to={`/search?q=${encodeURIComponent(query)}`}
                onClick={onSelect}
                className="flex items-center justify-center px-2 py-2 text-sm font-medium text-primary hover:bg-accent rounded-sm"
              >
                View all results for "{query}"
              </Link>
            </div>
          )}
        </>
      )}
    </div>
  );
};

