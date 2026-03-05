import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "./test-utils";
import userEvent from "@testing-library/user-event";
import { AddAphorismModal } from "../components/AddAphorismModal";

vi.mock("../api/aphorisms", () => ({
  createAphorism: vi.fn(),
  ApiRequestError: class ApiRequestError extends Error {
    status: number;
    details?: Record<string, string>;
    constructor(message: string, status: number, details?: Record<string, string>) {
      super(message);
      this.name = "ApiRequestError";
      this.status = status;
      this.details = details;
    }
  },
}));

import { createAphorism } from "../api/aphorisms";

describe("AddAphorismModal", () => {
  const onClose = vi.fn();
  const onSuccess = vi.fn();

  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("should render modal when open", () => {
    render(<AddAphorismModal isOpen={true} onClose={onClose} onSuccess={onSuccess} />);
    expect(screen.getByRole("heading", { name: "Add aphorism" })).toBeInTheDocument();
    expect(screen.getByText("Aphorism text")).toBeInTheDocument();
  });

  it("should not render when closed", () => {
    render(<AddAphorismModal isOpen={false} onClose={onClose} onSuccess={onSuccess} />);
    expect(screen.queryByRole("heading", { name: "Add aphorism" })).not.toBeInTheDocument();
  });

  it("should show validation error for empty text", async () => {
    const user = userEvent.setup();
    render(<AddAphorismModal isOpen={true} onClose={onClose} onSuccess={onSuccess} />);

    await user.click(screen.getByText("Save"));

    await waitFor(() => {
      expect(screen.getByText("Text cannot be empty")).toBeInTheDocument();
    });
    expect(createAphorism).not.toHaveBeenCalled();
  });

  it("should show validation error for whitespace-only text", async () => {
    const user = userEvent.setup();
    render(<AddAphorismModal isOpen={true} onClose={onClose} onSuccess={onSuccess} />);

    const textarea = screen.getByPlaceholderText("Enter aphorism text...");
    await user.type(textarea, "   ");
    await user.click(screen.getByText("Save"));

    await waitFor(() => {
      expect(screen.getByText("Text cannot be empty")).toBeInTheDocument();
    });
  });

  it("should call createAphorism and close on success", async () => {
    const user = userEvent.setup();
    vi.mocked(createAphorism).mockResolvedValue({
      id: "new-id",
      text: "New aphorism",
      createdAt: "2025-01-01T00:00:00Z",
    });

    render(<AddAphorismModal isOpen={true} onClose={onClose} onSuccess={onSuccess} />);

    const textarea = screen.getByPlaceholderText("Enter aphorism text...");
    await user.type(textarea, "New aphorism");
    await user.click(screen.getByText("Save"));

    await waitFor(() => {
      expect(createAphorism).toHaveBeenCalledWith("New aphorism");
    });
    expect(onClose).toHaveBeenCalled();
    expect(onSuccess).toHaveBeenCalled();
  });
});
