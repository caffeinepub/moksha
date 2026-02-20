export default function HeroBanner() {
  return (
    <div className="relative w-full h-[400px] md:h-[500px] overflow-hidden bg-gradient-to-br from-cream-100 to-terracotta-50">
      <img
        src="/assets/generated/hero-banner.dim_1920x600.png"
        alt="Moksha Jewelry Collection"
        className="w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-background/80 to-background/20 flex items-center">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl">
            <h1 className="text-4xl md:text-6xl font-serif font-bold text-foreground mb-4">
              Timeless Elegance
            </h1>
            <p className="text-lg md:text-xl text-foreground/80 mb-6">
              Discover handcrafted jewelry that tells your story
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

