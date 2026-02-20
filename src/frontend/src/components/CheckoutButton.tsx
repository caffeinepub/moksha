import { Button } from '@/components/ui/button';
import { useCreateCheckoutSession } from '../hooks/useMutations';
import { useCart } from '../contexts/CartContext';
import { ShoppingItem } from '../backend';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

export default function CheckoutButton() {
  const { items } = useCart();
  const createCheckoutSession = useCreateCheckoutSession();

  const handleCheckout = async () => {
    if (items.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    try {
      const shoppingItems: ShoppingItem[] = items.map((item) => ({
        productName: item.product.title,
        productDescription: item.product.description,
        priceInCents: item.product.price,
        quantity: BigInt(item.quantity),
        currency: 'usd',
      }));

      const session = await createCheckoutSession.mutateAsync(shoppingItems);
      
      if (!session?.url) {
        throw new Error('Stripe session missing url');
      }

      window.location.href = session.url;
    } catch (error: any) {
      toast.error(error.message || 'Failed to create checkout session');
      console.error('Checkout error:', error);
    }
  };

  return (
    <Button
      onClick={handleCheckout}
      disabled={createCheckoutSession.isPending || items.length === 0}
      className="w-full"
      size="lg"
    >
      {createCheckoutSession.isPending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Processing...
        </>
      ) : (
        'Proceed to Checkout'
      )}
    </Button>
  );
}

