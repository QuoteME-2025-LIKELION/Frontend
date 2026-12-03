import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import App from "@/App";
import { isPortfolio } from "@/demo/mode";

async function enableMocking() {
  if (!isPortfolio && (!import.meta.env.DEV || import.meta.env.VITE_ENABLE_MSW !== "true")) {
    return;
  }

  const { worker } = await import("./mocks/browser");
  return worker.start({
    onUnhandledRequest(request, print) {
      const url = new URL(request.url);
      if (
        isPortfolio &&
        url.pathname.startsWith("/api/") &&
        !(url.origin === window.location.origin && url.pathname === "/api/recommend")
      ) {
        print.error();
      }
    },
  });
}

enableMocking().then(() => {
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </StrictMode>
  );
}).catch(() => {
  document.getElementById("root")!.textContent = "데모를 시작하지 못했어요.";
});
