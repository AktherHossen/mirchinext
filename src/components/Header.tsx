import { useState, useEffect, useRef } from 'react';
import { Search, ShoppingCart, Heart, User, Menu, LogOut } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { useStore } from '@/lib/store';
import { useAuth } from '@/hooks/useAuth';
import { signOut } from '@/lib/supabase';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Avatar, AvatarFallback } from './ui/avatar';
import { useDebounce } from '@/hooks/useDebounce';
import { SearchSuggestions } from './SearchSuggestions';

interface HeaderProps {
  hideSearchBar?: boolean;
}

export const Header = ({ hideSearchBar = false }: HeaderProps) => {
  const { getCartCount, setCartOpen, setSidebarOpen, wishlist } = useStore();
  const { user } = useAuth();
  const cartCount = getCartCount();
  const wishlistCount = wishlist.length;
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const desktopSearchRef = useRef<HTMLDivElement>(null);
  const mobileSearchRef = useRef<HTMLDivElement>(null);
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      const isClickInsideDesktop = desktopSearchRef.current?.contains(target);
      const isClickInsideMobile = mobileSearchRef.current?.contains(target);
      
      if (!isClickInsideDesktop && !isClickInsideMobile) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Show suggestions when user types (at least 1 character)
  useEffect(() => {
    if (searchQuery.trim().length > 0) {
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
  }, [searchQuery]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery(''); // Clear search after navigating
      setShowSuggestions(false);
    }
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSearch(e);
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  const handleSuggestionSelect = () => {
    setShowSuggestions(false);
    setSearchQuery('');
  };

  const handleLogout = async () => {
    try {
      await signOut();
      toast.success('Logged out successfully');
      navigate('/');
    } catch (error: any) {
      toast.error('Failed to logout');
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-16 items-center gap-4 px-4 lg:px-0 lg:gap-0">
        {/* Desktop: Spacer matching sidebar width */}
        <div className="hidden lg:block lg:w-72 lg:flex lg:items-center lg:justify-start lg:pl-4">
          {/* Logo aligned with sidebar content padding */}
          <Link to="/" className="flex items-center gap-2 flex-shrink-0">
            <img 
              src="/mirchicart-logo.png" 
              alt="MIRCHICART" 
              className="h-12 w-auto object-contain"
            />
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={() => setSidebarOpen(true)}
        >
          <Menu className="h-5 w-5" />
        </Button>

        {/* Mobile Logo */}
        <Link to="/" className="flex items-center gap-2 flex-shrink-0 lg:hidden">
          <img 
            src="/mirchicart-logo.png" 
            alt="MIRCHICART" 
            className="h-12 w-auto object-contain"
          />
        </Link>

        {/* Search Bar - Desktop */}
        {!hideSearchBar && (
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-2xl lg:ml-1 lg:pr-4">
            <div ref={desktopSearchRef} className="relative w-full">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground z-10" />
              <Input
                type="search"
                placeholder="Search for products, categories..."
                className="pl-10 pr-4 w-full"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                onFocus={() => {
                  if (searchQuery.trim().length > 0) {
                    setShowSuggestions(true);
                  }
                }}
              />
              {showSuggestions && (
                <SearchSuggestions
                  query={debouncedSearchQuery}
                  onSelect={handleSuggestionSelect}
                />
              )}
            </div>
          </form>
        )}

        {/* Right Actions */}
        <div className="flex items-center gap-2 lg:pr-4 ml-auto flex-shrink-0">
          {/* User Icon - Single dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="relative">
                {user ? (
                  <Avatar className="h-6 w-6">
                    <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                      {user.email?.charAt(0).toUpperCase() || 'U'}
                    </AvatarFallback>
                  </Avatar>
                ) : (
                  <User className="h-5 w-5" />
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              {user ? (
                <>
                  <DropdownMenuLabel>My Account</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate('/account')}>
                    <User className="mr-2 h-4 w-4" />
                    My Account
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate('/account/orders')}>
                    <ShoppingCart className="mr-2 h-4 w-4" />
                    Orders
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                    <LogOut className="mr-2 h-4 w-4" />
                    Logout
                  </DropdownMenuItem>
                </>
              ) : (
                <>
                  <DropdownMenuItem onClick={() => navigate('/auth')}>
                    <User className="mr-2 h-4 w-4" />
                    Login / Sign up
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Wishlist Icon */}
          <Button 
            variant="ghost" 
            size="icon" 
            className="hidden sm:flex relative"
            onClick={() => navigate('/wishlist')}
          >
            <Heart className="h-5 w-5" />
            {wishlistCount > 0 && (
              <Badge
                variant="destructive"
                className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs bg-secondary"
              >
                {wishlistCount}
              </Badge>
            )}
          </Button>

          {/* Cart Icon */}
          <Button
            variant="ghost"
            size="icon"
            className="relative"
            onClick={() => setCartOpen(true)}
          >
            <ShoppingCart className="h-5 w-5" />
            {cartCount > 0 && (
              <Badge
                variant="destructive"
                className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs bg-secondary"
              >
                {cartCount}
              </Badge>
            )}
          </Button>
        </div>
      </div>

      {/* Mobile Search */}
      {!hideSearchBar && (
        <form onSubmit={handleSearch} className="md:hidden border-t px-4 py-2">
          <div ref={mobileSearchRef} className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground z-10" />
            <Input
              type="search"
              placeholder="Search for products, categories..."
              className="pl-10 pr-4 w-full"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              onFocus={() => {
                if (searchQuery.trim().length > 0) {
                  setShowSuggestions(true);
                }
              }}
            />
            {showSuggestions && (
              <SearchSuggestions
                query={debouncedSearchQuery}
                onSelect={handleSuggestionSelect}
              />
            )}
          </div>
        </form>
      )}
    </header>
  );
};
