import axios from "axios";

import { createSessionApi } from "@/api/createSessionApi";
import { isPortfolio } from "@/demo/mode";
import useAuthStore from "@/stores/useAuthStore";
import { tokenStorage } from "@/utils/auth/tokenStorage";

const api = isPortfolio
  ? axios.create({
      baseURL: window.location.origin,
      adapter: "fetch",
      env: {
        fetch: async (input, init) => {
          const { portfolioFetch } = await import("@/demo/portfolioFetch");
          return portfolioFetch(input, init);
        },
      },
    })
  : createSessionApi(
      { baseURL: import.meta.env.VITE_API_URL, withCredentials: true },
      () => {
        const state = useAuthStore.getState();
        return {
          version: state.sessionVersion,
          token: tokenStorage.getAccessToken(),
          refreshAccessToken: state.refreshAccessToken,
          logout: state.logout,
        };
      }
    );

export default api;
