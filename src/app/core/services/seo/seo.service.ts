
import { Injectable, Inject } from '@angular/core';
import { Title, Meta } from '@angular/platform-browser';
import { DOCUMENT } from '@angular/common';

export interface SeoData {
  title: string;
  description: string;
  url?: string;
  image?: string;
  type?: string;
  robots?: string;
  keywords?: string;
  schema?: any;
}

@Injectable({
  providedIn: 'root'
})
export class SeoService {

  private readonly siteName = 'Khani by Khanam';
  private readonly siteUrl = 'https://khanibykhanam.pk';

  constructor(
    private titleService: Title,
    private metaService: Meta,
    @Inject(DOCUMENT) private document: Document
  ) {}

  update(data: SeoData): void {

    const title = data.title
      ? `${data.title} | ${this.siteName}`
      : this.siteName;

    const description = data.description ||
      'Discover elegant ladies clothing at Khani by Khanam. Shop our latest collections online.';

    const url = data.url
      ? new URL(data.url, this.siteUrl).toString()
      : this.siteUrl + this.document.location.pathname;

    const image = data.image ||
      `${this.siteUrl}/assets/images/seo-default.webp`;

    const type = data.type || 'website';

    // Page title
    this.titleService.setTitle(title);

    // Standard SEO
    this.metaService.updateTag({
      name: 'description',
      content: description
    });

    this.metaService.updateTag({
      name: 'robots',
      content: data.robots || 'index, follow, max-image-preview:large'
    });

    if (data.keywords) {
      this.metaService.updateTag({
        name: 'keywords',
        content: data.keywords
      });
    }

    // Canonical URL
    let canonical = this.document.querySelector(
      'link[rel="canonical"]'
    ) as HTMLLinkElement | null;

    if (!canonical) {
      canonical = this.document.createElement('link');
      canonical.rel = 'canonical';
      this.document.head.appendChild(canonical);
    }

    canonical.href = url;

    // Open Graph
    this.metaService.updateTag({
      property: 'og:site_name',
      content: this.siteName
    });

    this.metaService.updateTag({
      property: 'og:type',
      content: type
    });

    this.metaService.updateTag({
      property: 'og:title',
      content: title
    });

    this.metaService.updateTag({
      property: 'og:description',
      content: description
    });

    this.metaService.updateTag({
      property: 'og:url',
      content: url
    });

    this.metaService.updateTag({
      property: 'og:image',
      content: image
    });

    this.metaService.updateTag({
      property: 'og:image:alt',
      content: data.title || this.siteName
    });

    // Twitter / X
    this.metaService.updateTag({
      name: 'twitter:card',
      content: 'summary_large_image'
    });

    this.metaService.updateTag({
      name: 'twitter:title',
      content: title
    });

    this.metaService.updateTag({
      name: 'twitter:description',
      content: description
    });

    this.metaService.updateTag({
      name: 'twitter:image',
      content: image
    });

    // Structured data
    if (data.schema) {
      this.updateSchema(data.schema);
    } else {
      this.removeSchema();
    }

  }

  updateSchema(schema: any): void {

    let script = this.document.getElementById(
      'website-seo-schema'
    ) as HTMLScriptElement | null;

    if (!script) {
      script = this.document.createElement('script');
      script.id = 'website-seo-schema';
      script.type = 'application/ld+json';
      this.document.head.appendChild(script);
    }

    script.textContent = JSON.stringify(schema);

  }

  removeSchema(): void {

    const script = this.document.getElementById(
      'website-seo-schema'
    );

    script?.remove();

  }

  getSiteUrl(): string {
    return this.siteUrl;
  }

}
