// /shared/api/fetchWithAuth.ts
// import { getToken } from '../../features/auth/model/authSlice'; // или из localStorage

// export async function fetchWithAuth(url: string, options: RequestInit = {}) {
//   const token = getToken();
//   return fetch(url, {
//     ...options,
//     headers: {
//       ...(options.headers || {}),
//       Authorization: `Bearer ${token}`,
//     },
//   });
// }
