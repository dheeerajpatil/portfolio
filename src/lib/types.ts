export type Category = { id: string; name: string; slug: string; description: string | null; created_at?: string };
export type Tag = { id: string; name: string; slug: string };

export type BlogStatus = 'draft' | 'published';

export type Blog = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  cover_image_url: string | null;
  cover_image_alt: string | null;
  category_id: string | null;
  author_name: string;
  status: BlogStatus;
  published_at: string | null;
  is_featured: boolean;
  reading_minutes: number;
  seo_title: string | null;
  seo_description: string | null;
  created_at: string;
  updated_at: string;
  category?: Pick<Category, 'id' | 'name' | 'slug'> | null;
  tags?: Tag[];
};

export type ContactMessage = {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  is_read: boolean;
  created_at: string;
};
