import { http } from "./http";

export type CategoryDto = {
  id: number;
  name: string;
  icon: string;
  banner: string;
  isActive: boolean;
  parentId?: number | null;
};

export type TagDto = {
  id: number;
  tagName: string;
  isActive: boolean;
};

export type CategorySavePayload = {
  name: string;
  icon: string;
  banner: string;
  isActive: boolean;
  parentId?: number;
};

export type TagSavePayload = {
  tagName: string;
  isActive: boolean;
};

export type ArticleAttachmentDto = {
  id: number;
  title: string;
  fileName: string;
};

export type ArticleSummaryDto = {
  id: number;
  title: string;
  abstract: string;
  banner: string;
  writer: string;
  authorName?: string | null;
  tag: string;
  keywords: string;
  dateTime: string;
  likeCount: number;
  viewCount: number;
  status: number;
  category?: CategoryDto | null;
  tags?: TagDto[];
};

export type ArticleDetailDto = ArticleSummaryDto & {
  text: string;
  video: string;
  attachments: ArticleAttachmentDto[];
  relatedArticle?: ArticleSummaryDto | null;
};

export type ArticleListResult = {
  page: number;
  pageSize: number;
  totalCount: number;
  items: ArticleSummaryDto[];
};

export type ArticleListQuery = {
  page?: number;
  pageSize?: number;
  search?: string;
  tagName?: string;
  writer?: string;
  categoryId?: number;
  status?: number;
};

export type ArticleAttachmentRequest = {
  title: string;
  fileName: string;
};

export type ArticleSavePayload = {
  title: string;
  abstract: string;
  text: string;
  video: string;
  banner: string;
  writer: string;
  tag: string;
  keywords: string;
  categoryId: number;
  status?: number;
  previousArticleId?: number;
  tagIds?: number[];
  attachments?: ArticleAttachmentRequest[];
};

export async function fetchArticles(query: ArticleListQuery = {}) {
  const response = await http.get<ArticleListResult>("/article", { params: query });
  return response.data;
}

export async function fetchArticle(id: number) {
  const response = await http.get<ArticleDetailDto>(`/article/${id}`);
  return response.data;
}

export async function createArticle(payload: ArticleSavePayload) {
  const response = await http.post<ArticleDetailDto>("/article", payload);
  return response.data;
}

export async function updateArticle(id: number, payload: ArticleSavePayload) {
  const response = await http.put<ArticleDetailDto>(`/article/${id}`, payload);
  return response.data;
}

export async function deleteArticle(id: number) {
  await http.delete(`/article/${id}`);
}

export async function fetchCategories(includeInactive?: boolean) {
  const response = await http.get<CategoryDto[]>("/article/categories", {
    params: includeInactive ? { includeInactive: true } : undefined,
  });
  return response.data;
}

export async function fetchTags(includeInactive?: boolean) {
  const response = await http.get<TagDto[]>("/article/tags", {
    params: includeInactive ? { includeInactive: true } : undefined,
  });
  return response.data;
}

export async function createCategory(payload: CategorySavePayload) {
  const response = await http.post<CategoryDto>("/article/categories", payload);
  return response.data;
}

export async function updateCategory(id: number, payload: CategorySavePayload) {
  const response = await http.put<CategoryDto>(`/article/categories/${id}`, payload);
  return response.data;
}

export async function deleteCategory(id: number) {
  await http.delete(`/article/categories/${id}`);
}

export async function createTag(payload: TagSavePayload) {
  const response = await http.post<TagDto>("/article/tags", payload);
  return response.data;
}

export async function updateTag(id: number, payload: TagSavePayload) {
  const response = await http.put<TagDto>(`/article/tags/${id}`, payload);
  return response.data;
}

export async function deleteTag(id: number) {
  await http.delete(`/article/tags/${id}`);
}
