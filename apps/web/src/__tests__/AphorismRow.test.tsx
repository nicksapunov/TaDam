import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "./test-utils";
import userEvent from "@testing-library/user-event";
import { AphorismRow } from "../components/AphorismRow";

const aphorism = {
  id: "1",
  text: "Knowledge is power",
  createdAt: "2025-01-01T00:00:00Z",
};

describe("AphorismRow", () => {
  const onEdit = vi.fn();
  const onDelete = vi.fn();

  beforeEach(() => {
    vi.resetAllMocks();
  });

  function renderRow() {
    return render(
      <table>
        <tbody>
          <AphorismRow aphorism={aphorism} onEdit={onEdit} onDelete={onDelete} />
        </tbody>
      </table>
    );
  }

  it("should display aphorism text", () => {
    renderRow();
    expect(screen.getByText("Knowledge is power")).toBeInTheDocument();
  });

  it("should have copy, edit and delete buttons", () => {
    renderRow();
    expect(screen.getByTitle("Copy")).toBeInTheDocument();
    expect(screen.getByTitle("Edit")).toBeInTheDocument();
    expect(screen.getByTitle("Delete")).toBeInTheDocument();
  });

  it("should call onEdit when edit button clicked", async () => {
    const user = userEvent.setup();
    renderRow();

    await user.click(screen.getByTitle("Edit"));
    expect(onEdit).toHaveBeenCalledWith(aphorism);
  });

  it("should call onDelete when delete button clicked", async () => {
    const user = userEvent.setup();
    renderRow();

    await user.click(screen.getByTitle("Delete"));
    expect(onDelete).toHaveBeenCalledWith(aphorism);
  });

  it("should copy text to clipboard when copy button clicked", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      writable: true,
      configurable: true,
    });

    renderRow();
    await user.click(screen.getByTitle("Copy"));

    expect(writeText).toHaveBeenCalledWith("Knowledge is power");
  });
});
