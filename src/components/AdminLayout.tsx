import { useState, useEffect, ReactNode } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  Users, 
  BarChart3, 
  Truck, 
  Settings,
  Bell,
  LogOut,
  User,
  ChevronDown,
  FolderTree,
  Tag,
  Building2,
  FileSpreadsheet
} from 'lucide-react';
import { Button } from './ui/button';
import { Avatar, AvatarFallback } from './ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { Badge } from './ui/badge';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { signOut } from '@/lib/supabase';
import { toast } from 'sonner';
import { checkIsAdmin } from '@/lib/supabase';
import { Loader2 } from 'lucide-react';

interface AdminLayoutProps {
  children: ReactNode;
}

interface MenuItem {
  title: string;
  icon: React.ElementType;
  path: string;
  badge?: number;
  children?: MenuItem[];
}

const menuItems: MenuItem[] = [
  {
    title: 'Dashboard',
    icon: LayoutDashboard,
    path: '/admin',
  },
  {
    title: 'Products',
    icon: Package,
    path: '/admin/products',
    children: [
      { title: 'All Products', icon: Package, path: '/admin/products' },
      { title: 'Categories', icon: FolderTree, path: '/admin/products/categories' },
      { title: 'Brands', icon: Building2, path: '/admin/products/brands' },
      { title: 'Import', icon: FileSpreadsheet, path: '/admin/import' },
    ],
  },
  {
    title: 'Orders',
    icon: ShoppingCart,
    path: '/admin/orders',
  },
  {
    title: 'Customers',
    icon: Users,
    path: '/admin/customers',
  },
  {
    title: 'Analytics',
    icon: BarChart3,
    path: '/admin/analytics',
  },
  {
    title: 'Shipping',
    icon: Truck,
    path: '/admin/shipping',
  },
  {
    title: 'Settings',
    icon: Settings,
    path: '/admin/settings',
  },
];

export const AdminLayout = ({ children }: AdminLayoutProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading: authLoading } = useAuth();
  const [checkingAdmin, setCheckingAdmin] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [expandedMenu, setExpandedMenu] = useState<string | null>(null);

  useEffect(() => {
    const checkAdminAccess = async () => {
      if (authLoading) return;
      
      if (!user) {
        navigate('/admin/login?redirect=' + encodeURIComponent(location.pathname), { replace: true });
        return;
      }

      try {
        setCheckingAdmin(true);
        const adminStatus = await checkIsAdmin(user.id);
        setIsAdmin(adminStatus);
        
        if (!adminStatus) {
          navigate('/', { replace: true });
        }
      } catch (error) {
        console.error('Error checking admin status:', error);
        navigate('/', { replace: true });
      } finally {
        setCheckingAdmin(false);
      }
    };

    checkAdminAccess();
  }, [user, authLoading, navigate, location.pathname]);

  // Auto-expand submenu if current route matches any child or parent
  useEffect(() => {
    if (location.pathname) {
      // Find which parent menu item contains the current path
      const activeParent = menuItems.find((item) => {
        if (item.children) {
          // Check if current path matches the parent path
          if (location.pathname === item.path || location.pathname.startsWith(item.path + '/')) {
            return true;
          }
          // Check if current path matches any child path
          return item.children.some((child) => {
            if (child.path === '/admin/products') {
              // Special case: /admin/products matches both parent and child
              return location.pathname === '/admin/products' || 
                     location.pathname.startsWith('/admin/products/');
            }
            return location.pathname === child.path || location.pathname.startsWith(child.path + '/');
          });
        }
        return false;
      });

      if (activeParent) {
        // Use functional update to avoid dependency on expandedMenu
        setExpandedMenu((current) => {
          // Only update if different to avoid unnecessary re-renders
          return current !== activeParent.title ? activeParent.title : current;
        });
      }
      // If no active parent found, don't change expandedMenu (keep current state)
      // This allows manual toggling to persist
    }
  }, [location.pathname]);

  const handleLogout = async () => {
    try {
      await signOut();
      toast.success('Logged out successfully');
      navigate('/admin/login');
    } catch (error: any) {
      toast.error('Failed to logout');
    }
  };

  const toggleMenu = (title: string) => {
    // Only toggle if clicking the same menu, otherwise switch to the new one
    if (expandedMenu === title) {
      setExpandedMenu(null);
    } else {
      setExpandedMenu(title);
    }
  };

  const isActive = (path: string, isChild: boolean = false) => {
    // Exact match always wins
    if (location.pathname === path) {
      return true;
    }
    
    // For dashboard, only exact match
    if (path === '/admin') {
      return false;
    }
    
    // For child items, check exact match or if it's a sub-path
    if (isChild) {
      // Check if current path starts with child path followed by / or is exactly the path
      return location.pathname === path || location.pathname.startsWith(path + '/');
    }
    
    // For parent items with children, only mark active if exactly matching
    // (not when on a child route)
    const parentItem = menuItems.find(item => item.path === path);
    if (parentItem?.children) {
      // Parent is only active if we're exactly on that path, not on a child
      return location.pathname === path;
    }
    
    // For parent items without children, use startsWith
    return location.pathname.startsWith(path + '/') || location.pathname === path;
  };

  // Show loading state
  if (authLoading || checkingAdmin || !isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-muted-foreground">Checking admin access...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Admin Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-white">
        <div className="flex h-16 items-center justify-between px-6">
          {/* Logo */}
          <Link to="/admin" className="flex items-center gap-2">
            <img 
              src="/mirchicart-logo.png" 
              alt="MIRCHICART Admin" 
              className="h-10 w-auto object-contain"
            />
            <span className="text-sm text-muted-foreground hidden sm:inline">Admin</span>
          </Link>

          {/* Right Actions */}
          <div className="flex items-center gap-4">
            {/* Notifications */}
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5" />
              <Badge 
                variant="destructive" 
                className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
              >
                0
              </Badge>
            </Button>

            {/* Admin Avatar Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2 h-auto p-1">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                      {user?.email?.charAt(0).toUpperCase() || 'A'}
                    </AvatarFallback>
                  </Avatar>
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">Admin</p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {user?.email}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate('/admin/settings')}>
                  <User className="mr-2 h-4 w-4" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Admin Sidebar */}
        <aside className="w-64 border-r bg-white">
          <nav className="p-4 space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const hasChildren = item.children && item.children.length > 0;
              const isExpanded = expandedMenu === item.title;
              const active = isActive(item.path);

              if (hasChildren) {
                // For parent with children, check if any child is active
                const hasActiveChild = item.children!.some(child => {
                  if (child.path === item.path) {
                    // If child has same path as parent, only child should be active
                    return location.pathname === child.path;
                  }
                  return location.pathname === child.path || location.pathname.startsWith(child.path + '/');
                });
                
                // Parent is only active if we're on the exact parent path AND no child matches
                const parentActive = location.pathname === item.path && !hasActiveChild;
                
                return (
                  <div key={item.title}>
                    <Button
                      variant={parentActive ? "secondary" : "ghost"}
                      className={cn(
                        "w-full justify-start gap-2",
                        parentActive && "bg-primary/10 text-primary"
                      )}
                      onClick={() => toggleMenu(item.title)}
                    >
                      <Icon className="h-4 w-4" />
                      <span className="flex-1 text-left">{item.title}</span>
                      <ChevronDown
                        className={cn(
                          "h-4 w-4 transition-transform",
                          isExpanded && "rotate-180"
                        )}
                      />
                    </Button>
                    {isExpanded && (
                      <div className="ml-6 mt-1 space-y-1">
                        {item.children!.map((child) => {
                          const ChildIcon = child.icon;
                          // For child items, check if current path matches exactly or is a sub-path
                          // But if child path equals parent path, only mark child active (not parent)
                          const childActive = child.path === location.pathname || 
                            (child.path !== item.path && location.pathname.startsWith(child.path + '/'));
                          return (
                            <Link 
                              key={child.path} 
                              to={child.path}
                              onClick={(e) => {
                                // Keep submenu open when clicking a child item
                                // Don't prevent default, just ensure menu stays expanded
                                e.stopPropagation();
                              }}
                            >
                              <Button
                                variant={childActive ? "secondary" : "ghost"}
                                className={cn(
                                  "w-full justify-start gap-2 text-sm",
                                  childActive && "bg-primary/10 text-primary"
                                )}
                              >
                                <ChildIcon className="h-4 w-4" />
                                {child.title}
                              </Button>
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link key={item.path} to={item.path}>
                  <Button
                    variant={active ? "secondary" : "ghost"}
                    className={cn(
                      "w-full justify-start gap-2",
                      active && "bg-primary/10 text-primary"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="flex-1 text-left">{item.title}</span>
                    {item.badge !== undefined && item.badge > 0 && (
                      <Badge variant="secondary" className="ml-auto">
                        {item.badge}
                      </Badge>
                    )}
                  </Button>
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-x-hidden">
          <div className="p-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

