import { useState, useEffect } from 'react';
import { useGetCategories } from '../hooks/useQueries';
import { useAddProduct, useUpdateProduct } from '../hooks/useMutations';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { Product, ExternalBlob } from '../backend';

interface ProductFormProps {
  isOpen: boolean;
  onClose: () => void;
  product?: Product | null;
}

export default function ProductForm({ isOpen, onClose, product }: ProductFormProps) {
  const { data: categories = [] } = useGetCategories();
  const addProduct = useAddProduct();
  const updateProduct = useUpdateProduct();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [uploadProgress, setUploadProgress] = useState(0);

  useEffect(() => {
    if (product) {
      setTitle(product.title);
      setDescription(product.description);
      setPrice((Number(product.price) / 100).toFixed(2));
      setCategoryId(product.categoryId);
      setImageFiles([]);
    } else {
      setTitle('');
      setDescription('');
      setPrice('');
      setCategoryId('');
      setImageFiles([]);
    }
    setUploadProgress(0);
  }, [product, isOpen]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setImageFiles(Array.from(e.target.files));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !description.trim() || !price || !categoryId) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (!product && imageFiles.length === 0) {
      toast.error('Please add at least one image');
      return;
    }

    try {
      const priceInCents = Math.round(parseFloat(price) * 100);
      
      let images: ExternalBlob[] = product?.images || [];
      
      if (imageFiles.length > 0) {
        setUploadProgress(1);
        images = await Promise.all(
          imageFiles.map(async (file, index) => {
            const bytes = new Uint8Array(await file.arrayBuffer());
            return ExternalBlob.fromBytes(bytes).withUploadProgress((percentage) => {
              const avgProgress = ((index * 100) + percentage) / imageFiles.length;
              setUploadProgress(Math.round(avgProgress));
            });
          })
        );
        setUploadProgress(100);
      }

      const productData: Product = {
        id: product?.id || `product-${Date.now()}`,
        title: title.trim(),
        description: description.trim(),
        price: BigInt(priceInCents),
        categoryId,
        images,
        timestamp: product?.timestamp || BigInt(Date.now() * 1000000),
      };

      if (product) {
        await updateProduct.mutateAsync(productData);
        toast.success('Product updated successfully');
      } else {
        await addProduct.mutateAsync(productData);
        toast.success('Product added successfully');
      }

      onClose();
    } catch (error) {
      toast.error(product ? 'Failed to update product' : 'Failed to add product');
      console.error(error);
    } finally {
      setUploadProgress(0);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{product ? 'Edit Product' : 'Add New Product'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Product title"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Product description"
              rows={4}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="price">Price (USD) *</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="0.00"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Category *</Label>
              <Select value={categoryId} onValueChange={setCategoryId} required>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="images">
              Images {!product && '*'}
              {product && ' (leave empty to keep existing images)'}
            </Label>
            <Input
              id="images"
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageChange}
            />
            {imageFiles.length > 0 && (
              <p className="text-sm text-muted-foreground">
                {imageFiles.length} {imageFiles.length === 1 ? 'file' : 'files'} selected
              </p>
            )}
            {product && imageFiles.length === 0 && (
              <p className="text-sm text-muted-foreground">
                Current: {product.images.length} {product.images.length === 1 ? 'image' : 'images'}
              </p>
            )}
          </div>

          {uploadProgress > 0 && uploadProgress < 100 && (
            <div className="space-y-2">
              <Label>Upload Progress</Label>
              <Progress value={uploadProgress} />
              <p className="text-sm text-muted-foreground text-center">{uploadProgress}%</p>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <Button
              type="submit"
              disabled={addProduct.isPending || updateProduct.isPending || (uploadProgress > 0 && uploadProgress < 100)}
              className="flex-1"
            >
              {addProduct.isPending || updateProduct.isPending
                ? 'Saving...'
                : product
                ? 'Update Product'
                : 'Add Product'}
            </Button>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
