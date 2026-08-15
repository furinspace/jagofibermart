import React, { useEffect } from 'react';
import { Product } from '../types';

interface SeoStructuredDataProps {
  products: Product[];
}

export const SeoStructuredData: React.FC<SeoStructuredDataProps> = ({ products }) => {
  useEffect(() => {
    // Inject Schema.org LocalBusiness & Organization JSON-LD
    const localBusinessSchema = {
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      name: 'Jago Fiber - Pabrik Cetakan Roster Fiber & Resin',
      image: 'https://images.unsplash.com/photo-1590381105924-c72589b9ef3f',
      '@id': 'https://jagofiber.com',
      url: 'https://jagofiber.com',
      telephone: '+6287794185518',
      priceRange: 'Rp 175.000 - Rp 450.000',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Jl. Raya Kediri - Pare',
        addressLocality: 'Kediri',
        addressRegion: 'Jawa Timur',
        postalCode: '64100',
        addressCountry: 'ID',
      },
      geo: {
        '@type': 'GeoCoordinates',
        latitude: -7.8164,
        longitude: 112.0118,
      },
      openingHoursSpecification: {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        opens: '08:00',
        closes: '17:00',
      },
    };

    // Inject Schema.org ItemList of Products
    const productListSchema = {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      itemListElement: products.map((product, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        item: {
          '@type': 'Product',
          name: product.name,
          image: product.image_url,
          description: product.description,
          category: product.category,
          offers: {
            '@type': 'Offer',
            priceCurrency: 'IDR',
            price: product.price,
            availability: product.stock_status === 'READY' ? 'https://schema.org/InStock' : 'https://schema.org/PreOrder',
            seller: {
              '@type': 'Organization',
              name: 'Jago Fiber Kediri',
            },
          },
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: '4.9',
            reviewCount: '128',
          },
        },
      })),
    };

    // Remove existing dynamic json-ld scripts if present
    const existingScripts = document.querySelectorAll('script[data-schema="jago-fiber"]');
    existingScripts.forEach((s) => s.remove());

    const script1 = document.createElement('script');
    script1.type = 'application/ld+json';
    script1.setAttribute('data-schema', 'jago-fiber');
    script1.text = JSON.stringify(localBusinessSchema);
    document.head.appendChild(script1);

    const script2 = document.createElement('script');
    script2.type = 'application/ld+json';
    script2.setAttribute('data-schema', 'jago-fiber');
    script2.text = JSON.stringify(productListSchema);
    document.head.appendChild(script2);

    return () => {
      const scripts = document.querySelectorAll('script[data-schema="jago-fiber"]');
      scripts.forEach((s) => s.remove());
    };
  }, [products]);

  return null;
};
