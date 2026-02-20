import { Link } from '@tanstack/react-router';
import { Product } from '../backend';
import { Card, CardContent } from '@/components/ui/card';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const imageUrl = product.images[0]?.getDirectURL() || '/assets/generated/necklace-1.dim_800x800.png';
  const price = (Number(product.price) / 100).toFixed(2);

  return (
    <Link to="/product/$productId" params={{ productId: product.id }}>
      <Card className="group overflow-hidden hover:shadow-warm transition-all duration-300 border-border/50">
        <div className="aspect-square overflow-hidden bg-muted">
          <img
            src={imageUrl}
            alt={product.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
        <CardContent className="p-4">
          <h3 className="font-medium text-foreground group-hover:text-primary transition-colors line-clamp-2 mb-2">
            {product.title}
          </h3>
          <p className="text-lg font-semibold text-primary">₹{price}</p>
        </CardContent>
      </Card>
    </Link>
  );
}
