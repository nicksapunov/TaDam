import { render, type RenderOptions, screen, waitFor, within } from "@testing-library/react";
import { IntlProvider } from "use-intl";
import { ToastProvider } from "../components/Toast";
import type { ReactElement } from "react";

import en from "../messages/en.json";

function AllProviders({ children }: { children: React.ReactNode }) {
  return (
    <IntlProvider locale="en" messages={en}>
      <ToastProvider>{children}</ToastProvider>
    </IntlProvider>
  );
}

function customRender(ui: ReactElement, options?: Omit<RenderOptions, "wrapper">) {
  return render(ui, { wrapper: AllProviders, ...options });
}

export { customRender as render, screen, waitFor, within };
