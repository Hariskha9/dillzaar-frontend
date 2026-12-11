
import {
  ChangeDetectorRef,
  Component,
  inject,
  OnInit,
  PLATFORM_ID
} from '@angular/core';

import {
  CommonModule,
  isPlatformBrowser
} from '@angular/common';

import {
  RouterModule,
  ActivatedRoute,
  Router
} from '@angular/router';

import { ProductCard } from '../shared-compnent/product-card/product-card';

import {
  Productdata,
  Product
} from '../../core/services/product/product';

import { CartService } from '../../core/services/cart/cart-service';
import { SeoService } from '../../core/services/seo/seo.service';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ProductCard
  ],
  templateUrl: './product-detail.html',
  styleUrl: './product-detail.css'
})
export class ProductDetail implements OnInit {

  encodeURIComponent = encodeURIComponent;

  private platformId = inject(PLATFORM_ID);

  // Current product
  product: Productdata | null = null;

  // Related products
  relatedProducts: any[] = [];

  // Loading states
  loading = true;
  relatedLoading = false;

  errorMessage = '';

  // Image gallery
  selectedImage = '';

  // Size selection
  selectedSize = '';
  sizes: string[] = ['XS', 'S', 'M', 'L'];

  // Lightbox
  isLightboxOpen = false;
  lightboxImage = '';

  // Quantity
  quantity = 1;

  // Prevent outdated product responses
  private productRequestId = 0;

  // Prevent outdated related-product responses
  private relatedRequestId = 0;

  constructor(
    private route: ActivatedRoute,
    private productService: Product,
    private cartService: CartService,
    private router: Router,
      private cdr: ChangeDetectorRef,
      private seoService: SeoService
  ) {}

  // ==========================================
  // INITIALIZE PRODUCT DETAIL PAGE
  // ==========================================

  ngOnInit(): void {

    if (isPlatformBrowser(this.platformId)) {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    }

    this.route.paramMap.subscribe(params => {

      const slug = params.get('slug');


      if (!slug) {
        this.product = null;
        this.loading = false;
        this.errorMessage = 'Product not found.';
        return;
      }

      this.loadProduct(slug);

    });

  }

  // ==========================================
  // LOAD PRODUCT BY SLUG
  // ==========================================


loadProduct(slug: string): void {

  const requestId = ++this.productRequestId;

  this.loading = true;
  this.relatedLoading = false;
  this.relatedProducts = [];
  this.errorMessage = '';
  this.product = null;
  this.selectedImage = '';

  this.productService.getProductBySlug(slug).subscribe({

    next: (response: any) => {

  if (requestId !== this.productRequestId) return;

  const productData = response?.data;

  if (!productData?.id) {
    this.product = null;
    this.loading = false;
    this.errorMessage = 'Product not found.';
    this.cdr.markForCheck();
    return;
  }

  this.product = productData;
  this.selectedImage = this.productImages[0] || '';
  this.selectedSize = '';
  this.quantity = 1;

  this.loading = false;

 

  this.cdr.markForCheck();

  this.seoService.update({

  title: `${productData.name} - Buy Online`,

  description:
    productData.short_description ||
    productData.description ||
    `${productData.name} available online at Khani by Khanam.`,

  url: `https://khanibykhanam.pk/product/${productData.slug}`,

  image: productData.featured_image,

  type: 'product',

  robots: productData.is_active
    ? 'index, follow'
    : 'noindex, nofollow',

  schema: {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: productData.name,
    description:
      productData.short_description ||
      productData.description,
    image: this.productImages,
    sku: productData.sku,
    brand: {
      '@type': 'Brand',
      name: 'Khani by Khanam'
    },
    offers: {
      '@type': 'Offer',
      url: `https://khanibykhanam.pk/product/${productData.slug}`,
      priceCurrency: 'PKR',
      price: String(
        productData.sale_price > 0
          ? productData.sale_price
          : productData.regular_price
      ),
      availability:
        productData.stock_quantity > 0
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock'
    }
  }

});

  this.loadRelatedProducts(Number(productData.id));

},

    error: (error: any) => {

      if (requestId !== this.productRequestId) {
        return;
      }


      this.product = null;
      this.loading = false;

      this.errorMessage =
        error?.error?.message ||
        'Unable to load product.';
              this.cdr.detectChanges();


    }
    

  });

}


  // ==========================================
  // PRODUCT IMAGES
  // ==========================================

  get productImages(): string[] {

    if (!this.product) {
      return [];
    }

    const images: string[] = [];

    const getImageUrl = (image: string): string => {

      if (!image) {
        return '';
      }

      if (
        image.startsWith('http://') ||
        image.startsWith('https://')
      ) {
        return image;
      }

      image = image.replace(/^\/+/, '');

      if (image.startsWith('storage/')) {
        return `http://127.0.0.1:8000/${image}`;
      }

      return `http://127.0.0.1:8000/storage/${image}`;

    };

    // Featured image
    const featuredImage = this.product.featured_image;

    if (featuredImage) {
      images.push(getImageUrl(featuredImage));
    }

    // Gallery images
    let gallery: any = this.product.gallery_images || [];

    if (typeof gallery === 'string') {

      try {
        gallery = JSON.parse(gallery);
      } catch {
        gallery = gallery ? [gallery] : [];
      }

    }

    if (Array.isArray(gallery)) {

      gallery.forEach((image: any) => {

        let imageUrl = '';

        if (typeof image === 'string') {

          imageUrl = image;

        } else if (image && typeof image === 'object') {

          imageUrl =
            image.url ||
            image.file_path ||
            image.path ||
            image.image ||
            '';

        }

        if (imageUrl) {

          const finalUrl = getImageUrl(imageUrl);

          if (!images.includes(finalUrl)) {
            images.push(finalUrl);
          }

        }

      });

    }

    return images;

  }

  // ==========================================
  // PRODUCT PRICE
  // ==========================================

  get productPrice(): number {

    if (!this.product) {
      return 0;
    }

    return Number(
      this.product.sale_price &&
      this.product.sale_price > 0
        ? this.product.sale_price
        : this.product.regular_price
    );

  }

  // ==========================================
  // FORMAT PRICE
  // ==========================================

  formatPrice(price: number | null | undefined): string {

    return Number(price || 0).toLocaleString('en-PK', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    });

  }

  // ==========================================
  // PRODUCT DISCOUNT
  // ==========================================

  getDiscount(regularPrice: number, salePrice: number): number {

    if (!regularPrice || !salePrice || salePrice >= regularPrice) {
      return 0;
    }

    return Math.round(
      ((regularPrice - salePrice) / regularPrice) * 100
    );

  }

  // ==========================================
  // CATEGORY NAME
  // ==========================================

  get categoryName(): string {

    return this.product?.category?.name || 'COLLECTION';

  }

  // ==========================================
  // PRODUCT AVAILABILITY
  // ==========================================

  get availability(): string {

    if (!this.product) {
      return 'Unavailable';
    }

    return this.product.stock_quantity > 0
      ? 'In Stock'
      : 'Out of Stock';

  }

  // ==========================================
  // STOCK CHECK
  // ==========================================

  get isInStock(): boolean {

    return !!this.product &&
      this.product.stock_quantity > 0 &&
      this.product.is_active;

  }

  // ==========================================
  // SELECT PRODUCT IMAGE
  // ==========================================

  selectImage(image: string): void {

    this.selectedImage = image;

  }

  // ==========================================
  // SELECT PRODUCT SIZE
  // ==========================================

  selectSize(size: string): void {

    this.selectedSize = size;

  }

  // ==========================================
  // OPEN LIGHTBOX
  // ==========================================

  openLightbox(image?: string): void {

    this.lightboxImage = image || this.selectedImage;
    this.isLightboxOpen = true;

  }

  // ==========================================
  // CLOSE LIGHTBOX
  // ==========================================

  closeLightbox(): void {

    this.isLightboxOpen = false;
    this.lightboxImage = '';

  }

  // ==========================================
  // LOAD RELATED PRODUCTS
  // ==========================================

 loadRelatedProducts(currentProductId: number): void {

  const requestId = ++this.relatedRequestId;

  this.relatedProducts = [];
  this.relatedLoading = true;

  this.cdr.markForCheck();


  this.productService.getPublicProducts(1).subscribe({

    next: (response: any) => {

      if (requestId !== this.relatedRequestId) return;

      const products = Array.isArray(response?.data?.data)
        ? response.data.data
        : Array.isArray(response?.data)
          ? response.data
          : [];

      this.relatedProducts = products
        .filter((item: any) =>
          Number(item.id) !== Number(currentProductId)
        )
        .slice(0, 8)
        .map((item: any) => ({
          ...item,
          categoryName: item.category?.name || 'COLLECTION',
          isWishlisted: false
        }));

      this.relatedLoading = false;


      this.cdr.markForCheck();

    },

    error: (error: any) => {

      if (requestId !== this.relatedRequestId) return;


      this.relatedProducts = [];
      this.relatedLoading = false;

      this.cdr.markForCheck();

    }

  });

}

  // ==========================================
  // TRACK PRODUCT
  // ==========================================

  trackByProductId(index: number, item: any): number {

    return item.id;

  }

  // ==========================================
  // ADD TO BAG
  // ==========================================

  addToBag(): void {

    if (!this.product) {
      return;
    }

    const quantity = this.quantity || 1;

    const stock = Number(
      this.product.stock_quantity || 0
    );

    if (stock < 1 || quantity > stock) {
      return;
    }

    this.cartService.addToCart(
      this.product,
      quantity
    );

  

    alert('Product added to your bag successfully!');

  }

  // ==========================================
  // WISHLIST
  // ==========================================

  handleWishlist(product: any): void {


  }

  // ==========================================
  // QUICK ADD
  // ==========================================

  handleQuickAdd(product: any): void {


  }

  // ==========================================
  // INCREASE QUANTITY
  // ==========================================

  increaseQuantity(): void {

    if (!this.product) {
      return;
    }

    if (this.quantity < this.product.stock_quantity) {
      this.quantity++;
    }

  }

  // ==========================================
  // DECREASE QUANTITY
  // ==========================================

  decreaseQuantity(): void {

    if (this.quantity > 1) {
      this.quantity--;
    }

  }

  // ==========================================
  // BUY NOW
  // ==========================================

  buyNow(): void {

    if (!this.product) {
      return;
    }

    const stock = this.product.stock_quantity ?? 0;

    if (this.quantity < 1 || this.quantity > stock) {
      return;
    }

    this.cartService.addToCart(
      this.product,
      this.quantity
    );

    this.router.navigate(['/checkout']);

  }

 

}
