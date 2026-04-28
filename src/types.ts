export interface Download {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  downloadUrl: string;
  categoryId: string;
  status: 'active' | 'inactive';
  clickCount: number;
  downloadCount: number;
  createdAt: any;
  updatedAt: any;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  createdAt: any;
}

export interface Admin {
  id: string;
  email: string;
  role: 'admin';
}
