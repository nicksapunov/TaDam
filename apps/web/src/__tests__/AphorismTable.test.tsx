import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "./test-utils";
import { AphorismTable } from "../components/AphorismTable";

vi.mock("../api/aphorisms", () => ({
  fetchAphorisms: vi.fn(),
  createAphorism: vi.fn(),
  updateAphorism: vi.fn(),
  deleteAphorism: vi.fn(),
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

import { fetchAphorisms } from "../api/aphorisms";

describe("AphorismTable", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("should show empty state when no aphorisms", async () => {
    vi.mocked(fetchAphorisms).mockResolvedValue({ items: [], total: 0 });

    render(<AphorismTable />);

    await waitFor(() => {
      expect(screen.getByText("No aphorisms yet")).toBeInTheDocument();
    });
    expect(screen.getByText("Add first aphorism")).toBeInTheDocument();
  });

  it("should display aphorisms in table", async () => {
    vi.mocked(fetchAphorisms).mockResolvedValue({
      items: [
        { id: "1", text: "Knowledge is power", createdAt: "2025-01-01T00:00:00Z" },
        { id: "2", text: "To be or not to be", createdAt: "2025-01-02T00:00:00Z" },
      ],
      total: 2,
    });

    render(<AphorismTable />);

    await waitFor(() => {
      expect(screen.getByText("Knowledge is power")).toBeInTheDocument();
    });
    expect(screen.getByText("To be or not to be")).toBeInTheDocument();
    expect(screen.getByText("Aphorism")).toBeInTheDocument();
    expect(screen.getByText("Actions")).toBeInTheDocument();
  });

  it("should call fetchAphorisms with correct params", async () => {
    vi.mocked(fetchAphorisms).mockResolvedValue({ items: [], total: 0 });

    render(<AphorismTable />);

    await waitFor(() => {
      expect(fetchAphorisms).toHaveBeenCalledWith(1, 20);
    });
  });

  it("should show pagination when total > 20", async () => {
    const items = Array.from({ length: 20 }, (_, i) => ({
      id: String(i),
      text: `Aphorism ${i}`,
      createdAt: "2025-01-01T00:00:00Z",
    }));
    vi.mocked(fetchAphorisms).mockResolvedValue({ items, total: 40 });

    render(<AphorismTable />);

    await waitFor(() => {
      expect(screen.getByText("Next")).toBeInTheDocument();
    });
    expect(screen.getByText("Previous")).toBeInTheDocument();
  });

  it("should show Add aphorism button when list is not empty", async () => {
    vi.mocked(fetchAphorisms).mockResolvedValue({
      items: [{ id: "1", text: "Test", createdAt: "2025-01-01T00:00:00Z" }],
      total: 1,
    });

    render(<AphorismTable />);

    await waitFor(() => {
      expect(screen.getByText("Add aphorism")).toBeInTheDocument();
    });
  });
});
