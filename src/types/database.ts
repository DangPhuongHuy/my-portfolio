export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type ProjectStatus = 'in_progress' | 'completed' | 'archived';

export interface EducationItem {
  school: string;
  degree: string;
  field?: string;
  start_year: string;
  end_year?: string;
  description?: string;
}

export interface SocialLinkItem {
  platform: string;
  label?: string;
  url: string;
}

export type Database = {
  public: {
    Tables: {
      admin_users: {
        Row: {
          created_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      posts: {
        Row: {
          content: string;
          cover_image: string | null;
          created_at: string;
          excerpt: string | null;
          id: string;
          is_published: boolean;
          project_id: string | null;
          published_at: string | null;
          slug: string;
          title: string;
          updated_at: string;
        };
        Insert: {
          content: string;
          cover_image?: string | null;
          created_at?: string;
          excerpt?: string | null;
          id?: string;
          is_published?: boolean;
          project_id?: string | null;
          published_at?: string | null;
          slug: string;
          title: string;
          updated_at?: string;
        };
        Update: {
          content?: string;
          cover_image?: string | null;
          created_at?: string;
          excerpt?: string | null;
          id?: string;
          is_published?: boolean;
          project_id?: string | null;
          published_at?: string | null;
          slug?: string;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'posts_project_id_fkey';
            columns: ['project_id'];
            isOneToOne: false;
            referencedRelation: 'projects';
            referencedColumns: ['id'];
          }
        ];
      };
      profile: {
        Row: {
          avatar_url: string | null;
          bio: string | null;
          education: Json;
          full_name: string;
          headline: string | null;
          id: number;
          social_links: Json;
          updated_at: string;
        };
        Insert: {
          avatar_url?: string | null;
          bio?: string | null;
          education?: Json;
          full_name: string;
          headline?: string | null;
          id?: number;
          social_links?: Json;
          updated_at?: string;
        };
        Update: {
          avatar_url?: string | null;
          bio?: string | null;
          education?: Json;
          full_name?: string;
          headline?: string | null;
          id?: number;
          social_links?: Json;
          updated_at?: string;
        };
        Relationships: [];
      };
      projects: {
        Row: {
          cover_image: string | null;
          created_at: string;
          demo_url: string | null;
          description: string | null;
          featured: boolean;
          id: string;
          repo_url: string | null;
          slug: string;
          sort_order: number;
          status: ProjectStatus;
          summary: string | null;
          tech_stack: string[];
          title: string;
          updated_at: string;
        };
        Insert: {
          cover_image?: string | null;
          created_at?: string;
          demo_url?: string | null;
          description?: string | null;
          featured?: boolean;
          id?: string;
          repo_url?: string | null;
          slug: string;
          sort_order?: number;
          status?: ProjectStatus;
          summary?: string | null;
          tech_stack?: string[];
          title: string;
          updated_at?: string;
        };
        Update: {
          cover_image?: string | null;
          created_at?: string;
          demo_url?: string | null;
          description?: string | null;
          featured?: boolean;
          id?: string;
          repo_url?: string | null;
          slug?: string;
          sort_order?: number;
          status?: ProjectStatus;
          summary?: string | null;
          tech_stack?: string[];
          title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      is_admin: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

export type ProfileRow = Database['public']['Tables']['profile']['Row'];
export type ProjectRow = Database['public']['Tables']['projects']['Row'];
export type PostRow = Database['public']['Tables']['posts']['Row'];
export type PostWithProject = PostRow & {
  projects?: Pick<ProjectRow, 'id' | 'title' | 'slug'> | null;
};
