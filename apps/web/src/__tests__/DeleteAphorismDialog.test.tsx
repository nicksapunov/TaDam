import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "./test-utils";
import userEvent from "@testing-library/user-event";
import { DeleteAphorismDialog } from "../components/DeleteAphorismDialog";

vi.mock("../api/aphorisms", () => ({
  deleteAphorism: vi.fn(),
  ApiRequestError: class ApiRequestError extends Error {
    status: number;
    constructor(message: string, status: number) {
      super(message);
      this.name = "ApiRequestError";
      this.status = status;
    }
  },
}));

import { deleteAphorism } from "../api/aphorisms";

const aphorism = {
  id: "1",
  text: "Knowledge is power",
  createdAt: "2025-01-01T00:00:00Z",
};

describe("DeleteAphorismDialog", () => {
  const onClose = vi.fn();
  const onSuccess = vi.fn();

  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("should not render when aphorism is null", () => {
    render(<DeleteAphorismDialog aphorism={null} onClose={onClose} onSuccess={onSuccess} />);
    expect(screen.queryByText("Delete aphorism")).not.toBeInTheDocument();
  });

  it("should show confirmation dialog with aphorism text", () => {
    render(<DeleteAphorismDialog aphorism={aphorism} onClose={onClose} onSuccess={onSuccess} />);
    expect(screen.getByText("Delete aphorism")).toBeInTheDocument();
    expect(screen.getByText("Are you sure you want to delete this aphorism?")).toBeInTheDocument();
    expect(screen.getByText(/Knowledge is power/)).toBeInTheDocument();
  });

  it("should call onClose when Cancel clicked", async () => {
    const user = userEvent.setup();
    render(<DeleteAphorismDialog aphorism={aphorism} onClose={onClose} onSuccess={onSuccess} />);

    await user.click(screen.getByText("Cancel"));
    expect(onClose).toHaveBeenCalled();
  });

  it("should call deleteAphorism and handlers on confirm", async () => {
    const user = userEvent.setup();
    vi.mocked(deleteAphorism).mockResolvedValue(undefined);

    render(<DeleteAphorismDialog aphorism={aphorism} onClose={onClose} onSuccess={onSuccess} />);

    await user.click(screen.getByText("Confirm"));

    await waitFor(() => {
      expect(deleteAphorism).toHaveBeenCalledWith("1");
    });
    expect(onClose).toHaveBeenCalled();
    expect(onSuccess).toHaveBeenCalled();
  });
});
