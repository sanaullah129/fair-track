import { useEffect } from "react";
import { useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import useAuthStore from "../../stores/useAuthStore";
import { authApi } from "../../api/auth";

const Logout = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const logout = useAuthStore((state) => state.logout);

  useEffect(() => {
    // Clear local state right away; the server call only removes the httpOnly cookie,
    // so its failure (e.g. already expired) must not keep the user signed in.
    logout();
    queryClient.clear();
    authApi.logout().catch(() => undefined);
    navigate("/login", { replace: true });
  }, [logout, navigate, queryClient]);

  return <div>Logging out...</div>;
};

export default Logout;
