import { useEffect, useState } from "react";
import { MOCK_FRIENDS } from "../../../entities/friends/mocks";
import type { Friend } from "../../../entities/friends/types";

export default function useFriends() {
  const [friends, setFriends] = useState<Friend[]>([]);

  useEffect(() => {
    // MVP: просто используем моки, дальше — fetch или RTK Query
    setFriends(MOCK_FRIENDS);
  }, []);

  return friends;
}
