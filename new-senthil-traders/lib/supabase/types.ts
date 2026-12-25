import type { Locale } from '@/lib/i18n';

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type UserRole = 'admin' | 'staff' | 'customer';
export type EnquiryStatus =
  | 'new'
  | 'contacted'
  | 'in_progress'
  | 'resolved'
  | 'closed'
  | 'spam';
export type ActivityEntityType =
  | 'auth'
  | 'product'
  | 'category'
  | 'translation'
  | 'media'
  | 'enquiry'
  | 'order'
  | 'content'
  | 'settings'
  | 'profile';
export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'completed'
  | 'cancelled';

export interface ProductSpecificationsJson {
  form?: string;
  origin?: string;
  typicalPackaging?: string;
  application?: string;
  availability?: string;
  pricing?: string;
  labSpecs?: string;
  demo?: boolean;
  [key: string]: string | boolean | number | null | undefined;
}

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          email: string | null;
          role: UserRole;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          email?: string | null;
          role?: UserRole;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string | null;
          email?: string | null;
          role?: UserRole;
          is_active?: boolean;
          updated_at?: string;
        };
        Relationships: [];
      };
      categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          image_url: string | null;
          is_active: boolean;
          sort_order: number;
          created_at: string;
          name_en?: string | null;
          name_ta?: string | null;
          name_ml?: string | null;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description?: string | null;
          image_url?: string | null;
          is_active?: boolean;
          sort_order?: number;
          created_at?: string;
          name_en?: string | null;
          name_ta?: string | null;
          name_ml?: string | null;
        };
        Update: {
          name?: string;
          slug?: string;
          description?: string | null;
          image_url?: string | null;
          is_active?: boolean;
          sort_order?: number;
          name_en?: string | null;
          name_ta?: string | null;
          name_ml?: string | null;
        };
        Relationships: [];
      };
      category_translations: {
        Row: {
          id: string;
          category_id: string;
          language_code: Locale;
          name: string;
          description: string | null;
          seo_title: string | null;
          seo_description: string | null;
        };
        Insert: {
          id?: string;
          category_id: string;
          language_code: Locale;
          name: string;
          description?: string | null;
          seo_title?: string | null;
          seo_description?: string | null;
        };
        Update: {
          language_code?: Locale;
          name?: string;
          description?: string | null;
          seo_title?: string | null;
          seo_description?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'category_translations_category_id_fkey';
            columns: ['category_id'];
            referencedRelation: 'categories';
            referencedColumns: ['id'];
          },
        ];
      };
      products: {
        Row: {
          id: string;
          category_id: string | null;
          slug: string;
          sku: string | null;
          price: number | null;
          currency: string;
          unit: string | null;
          stock_quantity: number | null;
          is_active: boolean;
          is_featured: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          category_id?: string | null;
          slug: string;
          sku?: string | null;
          price?: number | null;
          currency?: string;
          unit?: string | null;
          stock_quantity?: number | null;
          is_active?: boolean;
          is_featured?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          category_id?: string | null;
          slug?: string;
          sku?: string | null;
          price?: number | null;
          currency?: string;
          unit?: string | null;
          stock_quantity?: number | null;
          is_active?: boolean;
          is_featured?: boolean;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'products_category_id_fkey';
            columns: ['category_id'];
            referencedRelation: 'categories';
            referencedColumns: ['id'];
          },
        ];
      };
      product_translations: {
        Row: {
          id: string;
          product_id: string;
          language_code: Locale;
          locale?: Locale;
          name: string;
          short_description: string | null;
          description: string | null;
          specifications: ProductSpecificationsJson;
          seo_title: string | null;
          seo_description: string | null;
        };
        Insert: {
          id?: string;
          product_id: string;
          language_code: Locale;
          locale?: Locale;
          name: string;
          short_description?: string | null;
          description?: string | null;
          specifications?: ProductSpecificationsJson;
          seo_title?: string | null;
          seo_description?: string | null;
        };
        Update: {
          language_code?: Locale;
          locale?: Locale;
          name?: string;
          short_description?: string | null;
          description?: string | null;
          specifications?: ProductSpecificationsJson;
          seo_title?: string | null;
          seo_description?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'product_translations_product_id_fkey';
            columns: ['product_id'];
            referencedRelation: 'products';
            referencedColumns: ['id'];
          },
        ];
      };
      product_images: {
        Row: {
          id: string;
          product_id: string;
          storage_path: string;
          alt_text: string | null;
          alt_en?: string | null;
          alt_ta?: string | null;
          alt_ml?: string | null;
          sort_order: number;
          is_primary: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          storage_path: string;
          alt_text?: string | null;
          alt_en?: string | null;
          alt_ta?: string | null;
          alt_ml?: string | null;
          sort_order?: number;
          is_primary?: boolean;
          created_at?: string;
        };
        Update: {
          storage_path?: string;
          alt_text?: string | null;
          alt_en?: string | null;
          alt_ta?: string | null;
          alt_ml?: string | null;
          sort_order?: number;
          is_primary?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: 'product_images_product_id_fkey';
            columns: ['product_id'];
            referencedRelation: 'products';
            referencedColumns: ['id'];
          },
        ];
      };
      enquiries: {
        Row: {
          id: string;
          customer_name: string;
          name?: string;
          phone: string;
          email: string | null;
          product_id: string | null;
          product_interest: string | null;
          quantity_note: string | null;
          message: string;
          language_code: Locale;
          locale?: Locale;
          status: EnquiryStatus;
          internal_notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          customer_name: string;
          name?: string;
          phone: string;
          email?: string | null;
          product_id?: string | null;
          product_interest?: string | null;
          quantity_note?: string | null;
          message: string;
          language_code?: Locale;
          locale?: Locale;
          status?: EnquiryStatus;
          internal_notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          customer_name?: string;
          phone?: string;
          email?: string | null;
          product_id?: string | null;
          product_interest?: string | null;
          quantity_note?: string | null;
          message?: string;
          language_code?: Locale;
          status?: EnquiryStatus;
          internal_notes?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'enquiries_product_id_fkey';
            columns: ['product_id'];
            referencedRelation: 'products';
            referencedColumns: ['id'];
          },
        ];
      };
      site_content: {
        Row: {
          id: string;
          content_key: string;
          language_code: Locale;
          locale?: Locale;
          title: string | null;
          description: string | null;
          content: string | null;
          body?: string | null;
          updated_at: string;
        };
        Insert: {
          id?: string;
          content_key: string;
          language_code: Locale;
          locale?: Locale;
          title?: string | null;
          description?: string | null;
          content?: string | null;
          body?: string | null;
          updated_at?: string;
        };
        Update: {
          title?: string | null;
          description?: string | null;
          content?: string | null;
          body?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      site_settings: {
        Row: {
          id: string;
          setting_key: string;
          setting_value: Json;
          key?: string;
          value?: Json;
          updated_at: string;
        };
        Insert: {
          id?: string;
          setting_key: string;
          setting_value: Json;
          key?: string;
          value?: Json;
          updated_at?: string;
        };
        Update: {
          setting_value?: Json;
          value?: Json;
          updated_at?: string;
        };
        Relationships: [];
      };
      orders: {
        Row: {
          id: string;
          order_number: number;
          customer_name: string;
          phone: string;
          email: string | null;
          address: string | null;
          locale: Locale;
          status: OrderStatus;
          subtotal: number;
          shipping_amount: number;
          total: number;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          customer_name: string;
          phone: string;
          email?: string | null;
          address?: string | null;
          locale?: Locale;
          status?: OrderStatus;
          subtotal?: number;
          shipping_amount?: number;
          total?: number;
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          status?: OrderStatus;
          notes?: string | null;
        };
        Relationships: [];
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          product_id: string | null;
          product_name: string;
          quantity: number;
          unit_price: number;
          line_total: number;
        };
        Insert: {
          id?: string;
          order_id: string;
          product_id?: string | null;
          product_name: string;
          quantity: number;
          unit_price: number;
          line_total: number;
        };
        Update: {
          quantity?: number;
          unit_price?: number;
          line_total?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'order_items_order_id_fkey';
            columns: ['order_id'];
            referencedRelation: 'orders';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'order_items_product_id_fkey';
            columns: ['product_id'];
            referencedRelation: 'products';
            referencedColumns: ['id'];
          },
        ];
      };
      admin_activity_logs: {
        Row: {
          id: string;
          actor_id: string | null;
          actor_email: string | null;
          action: string;
          entity_type: ActivityEntityType;
          entity_id: string | null;
          summary: string;
          metadata: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          actor_id?: string | null;
          actor_email?: string | null;
          action: string;
          entity_type: ActivityEntityType;
          entity_id?: string | null;
          summary: string;
          metadata?: Json;
          created_at?: string;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

export type DataSource = 'supabase' | 'local-fallback';

export interface LocalizedCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  imageUrl: string;
  sortOrder: number;
  groupLabel: string;
  source: DataSource;
}

export interface LocalizedProductImage {
  id: string;
  storagePath: string;
  url: string;
  altText: string;
  sortOrder: number;
  isPrimary: boolean;
}

export interface LocalizedProduct {
  id: string;
  slug: string;
  sku: string | null;
  categoryId: string | null;
  categorySlug: string;
  categoryName: string;
  groupLabel: string;
  name: string;
  shortDescription: string;
  description: string;
  price: number | null;
  currency: string;
  unit: string | null;
  stockQuantity: number | null;
  isFeatured: boolean;
  specifications: ProductSpecificationsJson;
  highlights: string[];
  packagingOptions: string[];
  primaryImageUrl: string;
  images: LocalizedProductImage[];
  source: DataSource;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  source: DataSource;
}

export interface LocalizedSiteContent {
  contentKey: string;
  languageCode: Locale;
  title: string | null;
  description: string | null;
  content: string | null;
  source: DataSource;
}
