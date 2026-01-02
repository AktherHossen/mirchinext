import { useEffect } from 'react';
import { Product } from '@/lib/store';

interface SEOHeadProps {
  product?: Product;
  title?: string;
  description?: string;
  keywords?: string[];
}

export const SEOHead = ({ product, title, description, keywords }: SEOHeadProps) => {
  useEffect(() => {
    // Update document title
    if (product) {
      document.title = `${product.name} - MIRCHICART`;
    } else if (title) {
      document.title = title;
    }

    // Update or create meta tags
    const updateMetaTag = (name: string, content: string, attribute: string = 'name') => {
      let element = document.querySelector(`meta[${attribute}="${name}"]`) as HTMLMetaElement;
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attribute, name);
        document.head.appendChild(element);
      }
      element.setAttribute('content', content);
    };

    // Description
    if (product) {
      updateMetaTag('description', product.description || `${product.name} - Available at MIRCHICART`);
    } else if (description) {
      updateMetaTag('description', description);
    }

    // Keywords from tags
    const tags = product?.tags || keywords || [];
    if (tags.length > 0) {
      updateMetaTag('keywords', tags.join(', '));
    }

    // Open Graph tags for social sharing
    if (product) {
      updateMetaTag('og:title', product.name, 'property');
      updateMetaTag('og:description', product.description || `${product.name} - Available at MIRCHICART`, 'property');
      updateMetaTag('og:image', product.image, 'property');
      updateMetaTag('og:type', 'product', 'property');
      updateMetaTag('og:price:amount', product.price.toString(), 'property');
      updateMetaTag('og:price:currency', 'EUR', 'property');
    }

    // Twitter Card tags
    if (product) {
      updateMetaTag('twitter:card', 'summary_large_image');
      updateMetaTag('twitter:title', product.name);
      updateMetaTag('twitter:description', product.description || `${product.name} - Available at MIRCHICART`);
      updateMetaTag('twitter:image', product.image);
    }

    // Structured data (JSON-LD) for SEO
    if (product) {
      let structuredData = document.getElementById('product-structured-data');
      if (!structuredData) {
        structuredData = document.createElement('script');
        structuredData.id = 'product-structured-data';
        structuredData.type = 'application/ld+json';
        document.head.appendChild(structuredData);
      }

      const jsonLd = {
        '@context': 'https://schema.org/',
        '@type': 'Product',
        name: product.name,
        description: product.description,
        image: product.image,
        brand: product.brandName ? {
          '@type': 'Brand',
          name: product.brandName
        } : undefined,
        offers: {
          '@type': 'Offer',
          price: product.price,
          priceCurrency: 'EUR',
          availability: product.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
          url: window.location.href
        },
        aggregateRating: product.rating > 0 ? {
          '@type': 'AggregateRating',
          ratingValue: product.rating,
          reviewCount: product.reviews
        } : undefined
      };

      structuredData.textContent = JSON.stringify(jsonLd);
    }
  }, [product, title, description, keywords]);

  return null; // This component doesn't render anything
};

