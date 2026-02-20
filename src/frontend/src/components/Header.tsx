import { Link, useNavigate } from '@tanstack/react-router';
import { ShoppingCart, Search, Menu, X, MoreVertical } from 'lucide-react';
import { useState } from 'react';
import { useCart } from '../contexts/CartContext';
import { useGetCategories } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import LoginButton from './LoginButton';
import ProfileSetupModal from './ProfileSetupModal';

export default function Header() {
  const { itemCount } = useCart();
  const { data: categories = [] } = useGetCategories();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (searchQuery.trim()) {
      navigate({ to: '/catalog', search: { q: searchQuery } });
      setSearchQuery('');
      setMobileMenuOpen(false);
    }
  };

  const handleMenuClick = () => {
    console.log('Three-dot menu clicked');
  };

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center justify-between">
            {/* Left side: Logo, Navigation, and Search */}
            <div className="flex items-center gap-6 flex-1">
              {/* Logo */}
              <Link to="/" className="flex items-center gap-3">
                <img
                  src="/assets/generated/moksha-logo.dim_400x400.png"
                  alt="Moksha"
                  className="h-10 w-10 object-contain"
                />
                <span className="text-2xl font-serif font-bold text-primary">Moksha</span>
              </Link>

              {/* Desktop Navigation */}
              <nav className="hidden md:flex items-center gap-6">
                <Link
                  to="/catalog"
                  className="text-sm font-medium text-foreground/80 hover:text-primary transition-colors"
                >
                  All Jewelry
                </Link>
                {categories.slice(0, 3).map((category) => (
                  <Link
                    key={category.id}
                    to="/catalog"
                    search={{ categoryId: category.id }}
                    className="text-sm font-medium text-foreground/80 hover:text-primary transition-colors"
                  >
                    {category.name}
                  </Link>
                ))}
              </nav>

              {/* Search Bar - Desktop */}
              <form onSubmit={handleSearch} className="hidden md:flex items-center gap-2 flex-1 max-w-md">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder="Search jewelry..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 bg-muted/50"
                  />
                </div>
                <Button 
                  type="submit" 
                  size="icon"
                  className="bg-primary hover:bg-primary/90 text-primary-foreground"
                >
                  <Search className="h-4 w-4" />
                </Button>
              </form>
            </div>

            {/* Right side: Actions and Three-dot Menu */}
            <div className="flex items-center gap-3">
              <LoginButton />
              <Link to="/cart">
                <Button variant="ghost" size="icon" className="relative">
                  <ShoppingCart className="h-5 w-5" />
                  {itemCount > 0 && (
                    <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-medium">
                      {itemCount}
                    </span>
                  )}
                </Button>
              </Link>

              {/* Three-dot Menu - Desktop */}
              <Button
                variant="ghost"
                size="icon"
                onClick={handleMenuClick}
                className="hidden md:flex hover:bg-primary/10"
              >
                <MoreVertical className="h-5 w-5" />
              </Button>

              {/* Mobile Menu Button */}
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>
            </div>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden py-4 border-t">
              <form onSubmit={handleSearch} className="mb-4 flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder="Search jewelry..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 bg-muted/50"
                  />
                </div>
                <Button 
                  type="submit" 
                  size="icon"
                  className="bg-primary hover:bg-primary/90 text-primary-foreground"
                >
                  <Search className="h-4 w-4" />
                </Button>
              </form>
              <nav className="flex flex-col gap-3">
                <Link
                  to="/catalog"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm font-medium text-foreground/80 hover:text-primary transition-colors py-2"
                >
                  All Jewelry
                </Link>
                {categories.map((category) => (
                  <Link
                    key={category.id}
                    to="/catalog"
                    search={{ categoryId: category.id }}
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-sm font-medium text-foreground/80 hover:text-primary transition-colors py-2"
                  >
                    {category.name}
                  </Link>
                ))}
              </nav>
            </div>
          )}
        </div>
      </header>
      <ProfileSetupModal />
    </>
  );
}
