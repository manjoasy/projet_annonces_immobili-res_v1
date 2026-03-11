export type Profile = {
  id: string;
  role: 'agent' | 'client';
  firstname: string | null;
  lastname: string | null;
  updated_at: string;
};

export type Property = {
  id: string;
  title: string;
  description: string | null;
  price: number;
  city: string;
  agent_id: string;
  is_published: boolean;
  created_at: string;
};
