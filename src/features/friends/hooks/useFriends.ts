import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "../../../app/store";
import type { Friend } from "../../../entities/friends/types";

export default function useFriends() {
  const [friends, setFriends] = useState<Friend[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Получаем токен из Redux или localStorage
  const token = useSelector((state: RootState) => state.auth.accessToken);

  useEffect(() => {
    async function fetchFriends() {
      if (!token) {
        setError("Нет авторизации");
        setLoading(false);
        setFriends([]);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const response = await fetch('http://localhost:3000/friends', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Ошибка загрузки друзей');
        }

        const data: Friend[] = await response.json();
        setFriends(data);
      } catch (error: any) {
        setError(error.message);
        setFriends([]);
      } finally {
        setLoading(false);
      }
    }

    fetchFriends();
  }, [token]);

  return { friends, loading, error };
}
