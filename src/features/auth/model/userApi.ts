import type { User } from "../../../entities/user/types";
import { api } from "../../../shared/api/baseApi";

// Если нужно — добавь tagTypes: ["User"] в baseApi

export const userApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Получить свой профиль (GET /profile/me)
    getMyProfile: builder.query<User, void>({
      query: () => "/profile/me",
      providesTags: [{ type: "User", id: "ME" }],
    }),

    // Получить профиль любого пользователя (GET /users/:id)
    getUserById: builder.query<User, number>({
      query: (userId) => `/users/${userId}`,
      providesTags: (_result, _error, userId) => [{ type: "User", id: userId }],
    }),

    // Обновить свой профиль (PATCH /profile/me)
    updateProfile: builder.mutation<User, Partial<User>>({
      query: (body) => ({
        url: "/profile/me",
        method: "PATCH",
        body,
      }),
      invalidatesTags: [{ type: "User", id: "ME" }],
    }),
    uploadAvatar: builder.mutation<{ avatarUrl: string }, FormData>({
      query: (formData) => ({
        url: "/profile/avatar",
        method: "POST",
        body: formData,
      }),
      invalidatesTags: [{ type: "User", id: "ME" }],
    }),

    // (Опционально) Удалить профиль
    deleteProfile: builder.mutation<{ success: boolean }, void>({
      query: () => ({
        url: "/profile/me",
        method: "DELETE",
      }),
      invalidatesTags: [{ type: "User", id: "ME" }],
    }),
    searchUsers: builder.query<User[], string>({
      query: (query) => `/users/search?query=${encodeURIComponent(query)}`,
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetMyProfileQuery,
  useGetUserByIdQuery,
  useUploadAvatarMutation,
  useUpdateProfileMutation,
  useDeleteProfileMutation,
  useSearchUsersQuery
} = userApi;
