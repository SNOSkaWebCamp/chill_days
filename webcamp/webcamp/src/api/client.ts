const API_URL = '';

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || `Ошибка сервера: ${response.status}`);
  }

  return response.json();
}

export interface BackendUser {
  id: number;
  username: string;
  role: string;
  status: string;
  bio: string;
}

export interface BackendArticle {
  id: number;
  author_id: number;
  author_name: string;
  title: string;
  tags: string;
  status: string;
  answers_count?: number;
  created_at?: string;
}

export interface BackendComment {
  id: number;
  article_id: number;
  author_id: number;
  author_name: string;
  text: string;
  created_at: string;
}

export const api = {
  register: (username: string, password: string) =>
    request<{ message: string }>('/register', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),

  login: (username: string, password: string) =>
    request<{ access_token: string; role: string; username: string }>('/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),

  logout: () => request<{ message: string }>('/logout', { method: 'POST' }),

  getMe: () => request<BackendUser>('/me'),

  updateMe: (status: string, bio: string) =>
    request<{ message: string }>('/me', {
      method: 'PATCH',
      body: JSON.stringify({ status, bio }),
    }),

  getArticles: (search?: string, filter?: string, sort?: string) => {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (filter) params.append('filter', filter);
    if (sort) params.append('sort', sort);
    return request<{ articles: BackendArticle[] }>(`/articles?${params.toString()}`);
  },

  getArticleById: (id: number) =>
    request<{ article: BackendArticle; comments: BackendComment[] }>(`/articles/${id}`),

  createAndPublishArticle: (title: string, _bodyText: string, tagsList: string[]) =>
    request<{ message: string; article_id: number }>('/articles', {
      method: 'POST',
      body: JSON.stringify({
        title,
        tags: tagsList.join(', '),
      }),
    }),

  deleteArticle: (id: number) =>
    request<{ message: string }>(`/articles/${id}`, { method: 'DELETE' }),

  addComment: (articleId: number, text: string) =>
    request<{ comment: BackendComment }>(`/articles/${articleId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ text }),
    }),

  getMyArticles: () =>
    request<{ articles: BackendArticle[]; comments: BackendComment[] }>('/my-articles'),
  
    deleteComment: (articleId: number, commentId: number) =>
    request<{ message: string }>(`/articles/${articleId}/comments/${commentId}`, {
      method: 'DELETE',
    }),

  getPopularTags: () => request<{ tags: string[] }>('/tags/popular'),

};

