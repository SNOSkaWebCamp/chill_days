export interface User {
  id: number | string;
  username: string;
  name: string;
  status: string;
  bio: string;
  avatarUrl?: string;
  interests: string[];
}

export interface Question {
  id: number | string;
  title: string;
  body: string;
  authorUsername: string;
  authorAvatar?: string;
  tags: string[];
  answersCount: number;
  createdAt: string;
}