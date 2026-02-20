import { useState, useMemo } from 'react';
import { useSearch } from '@tanstack/react-router';
import { useGetProducts, useGetCategories } from '../hooks/useQueries';
import HeroBanner from '../components/HeroBanner';
import ProductGrid from '../components/ProductGrid';
import ProductFilters from '../components/ProductFilters';
import Pagination from '../components/Pagination';
import { Product } from '../backend';

export default function ProductCatalog() {
  const search = useSearch({ strict: false }) as { categoryId?: string; q?: string };
  const { data: products = [], isLoading: productsLoading } = useGetProducts();
  const { data: categories = [] } = useGetCategories();

  const [selectedCategory, setSelectedCategory] = useState<string | null>(search.categoryId || null);
  const [sortBy, setSortBy] = useState('default');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  const filteredAndSortedProducts = useMemo(() => {
    let filtered = [...products];

    // Apply category filter
    if (selectedCategory) {
      filtered = filtered.filter((p) => p.categoryId === selectedCategory);
    }

    // Apply search filter
    if (search.q) {
      const query = search.q.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.title.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query)
      );
    }

    // Apply sorting
    if (sortBy === 'price-asc') {
      filtered.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortBy === 'price-desc') {
      filtered.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sortBy === 'name-asc') {
      filtered.sort((a, b) => a.title.localeCompare(b.title));
    }

    return filtered;
  }, [products, selectedCategory, sortBy, search.q]);

  const totalPages = Math.ceil(filteredAndSortedProducts.length / itemsPerPage);
  const paginatedProducts = filteredAndSortedProducts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleCategoryChange = (categoryId: string | null) => {
    setSelectedCategory(categoryId);
    setCurrentPage(1);
  };

  const handleSortChange = (sort: string) => {
    setSortBy(sort);
    setCurrentPage(1);
  };

  if (productsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Loading products...</p>
      </div>
    );
  }

  return (
    <div>
      <HeroBanner />
      
      <div className="container mx-auto px-4 py-12">
        {search.q && (
          <div className="mb-6">
            <h2 className="text-2xl font-serif font-bold">
              Search results for "{search.q}"
            </h2>
            <p className="text-muted-foreground mt-1">
              {filteredAndSortedProducts.length} {filteredAndSortedProducts.length === 1 ? 'product' : 'products'} found
            </p>
          </div>
        )}

        <ProductFilters
          categories={categories}
          selectedCategory={selectedCategory}
          sortBy={sortBy}
          onCategoryChange={handleCategoryChange}
          onSortChange={handleSortChange}
        />

        <ProductGrid products={paginatedProducts} />

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </div>
    </div>
  );
}

