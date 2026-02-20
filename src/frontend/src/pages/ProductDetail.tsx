import { useState } from 'react';
import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetProducts, useGetCategories } from '../hooks/useQueries';
import { useCart } from '../contexts/CartContext';
import ImageGallery from '../components/ImageGallery';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { ArrowLeft, ShoppingCart } from 'lucide-react';

export default function ProductDetail() {
  const { productId } = useParams({ strict: false }) as { productId: string };
  const navigate = useNavigate();
  const { data: products = [] } = useGetProducts();
  const { data: categories = [] } = useGetCategories();
  const { addToCart } = useCart();

  const [quantity, setQuantity] = useState(1);

  const product = products.find((p) => p.id === productId);
  const category = product ? categories.find((c) => c.id === product.categoryId) : null;

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Product not found</h2>
          <Button onClick={() => navigate({ to: '/catalog' })}>
            Back to Catalog
          </Button>
        </div>
      </div>
    );
  }

  const price = (Number(product.price) / 100).toFixed(2);

  const handleAddToCart = () => {
    addToCart(product, quantity);
    toast.success(`Added ${quantity} ${quantity === 1 ? 'item' : 'items'} to cart`);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <Button
        variant="ghost"
        onClick={() => navigate({ to: '/catalog' })}
        className="mb-6"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Catalog
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Image Gallery */}
        <div>
          <ImageGallery images={product.images} />
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          {category && (
            <Badge variant="secondary" className="mb-2">
              {category.name}
            </Badge>
          )}

          <div>
            <h1 className="text-3xl md:text-4xl font-serif font-bold mb-3">
              {product.title}
            </h1>
            <p className="text-3xl font-bold text-primary">₹{price}</p>
          </div>

          <div className="prose prose-sm max-w-none">
            <p className="text-foreground/80">{product.description}</p>
          </div>

          <div className="border-t pt-6 space-y-4">
            <div className="flex items-end gap-4">
              <div className="flex-1 max-w-[120px]">
                <Label htmlFor="quantity">Quantity</Label>
                <Input
                  id="quantity"
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  className="mt-1"
                />
              </div>
              <Button onClick={handleAddToCart} size="lg" className="flex-1">
                <ShoppingCart className="mr-2 h-5 w-5" />
                Add to Cart
              </Button>
            </div>
          </div>

          <div className="border-t pt-6 space-y-3 text-sm text-muted-foreground">
            <p>✓ Handcrafted with care</p>
            <p>✓ Premium quality materials</p>
            <p>✓ Secure checkout</p>
          </div>
        </div>
      </div>
    </div>
  );
}
