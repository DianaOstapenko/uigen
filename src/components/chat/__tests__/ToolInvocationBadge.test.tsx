import { test, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ToolInvocationBadge } from "../ToolInvocationBadge";

afterEach(() => {
  cleanup();
});

test("shows 'Creating <file>' for str_replace_editor create command", () => {
  render(
    <ToolInvocationBadge
      tool={{ toolName: "str_replace_editor", state: "call", args: { command: "create", path: "src/components/Card.jsx" } }}
    />
  );
  expect(screen.getByText("Creating Card.jsx")).toBeDefined();
});

test("shows 'Editing <file>' for str_replace_editor str_replace command", () => {
  render(
    <ToolInvocationBadge
      tool={{ toolName: "str_replace_editor", state: "call", args: { command: "str_replace", path: "src/App.jsx" } }}
    />
  );
  expect(screen.getByText("Editing App.jsx")).toBeDefined();
});

test("shows 'Editing <file>' for str_replace_editor insert command", () => {
  render(
    <ToolInvocationBadge
      tool={{ toolName: "str_replace_editor", state: "call", args: { command: "insert", path: "src/App.jsx" } }}
    />
  );
  expect(screen.getByText("Editing App.jsx")).toBeDefined();
});

test("shows 'Reading <file>' for str_replace_editor view command", () => {
  render(
    <ToolInvocationBadge
      tool={{ toolName: "str_replace_editor", state: "call", args: { command: "view", path: "src/index.js" } }}
    />
  );
  expect(screen.getByText("Reading index.js")).toBeDefined();
});

test("shows 'Deleting <file>' for file_manager delete command", () => {
  render(
    <ToolInvocationBadge
      tool={{ toolName: "file_manager", state: "call", args: { command: "delete", path: "src/old/Component.jsx" } }}
    />
  );
  expect(screen.getByText("Deleting Component.jsx")).toBeDefined();
});

test("shows rename label with old and new file names", () => {
  render(
    <ToolInvocationBadge
      tool={{
        toolName: "file_manager",
        state: "call",
        args: { command: "rename", path: "src/Foo.jsx", new_path: "src/Bar.jsx" },
      }}
    />
  );
  expect(screen.getByText("Renaming Foo.jsx → Bar.jsx")).toBeDefined();
});

test("falls back to tool name for unknown tools", () => {
  render(
    <ToolInvocationBadge
      tool={{ toolName: "unknown_tool", state: "call", args: {} }}
    />
  );
  expect(screen.getByText("unknown_tool")).toBeDefined();
});

test("shows spinner when state is not result", () => {
  const { container } = render(
    <ToolInvocationBadge
      tool={{ toolName: "str_replace_editor", state: "call", args: { command: "create", path: "App.jsx" } }}
    />
  );
  expect(container.querySelector(".animate-spin")).toBeDefined();
});

test("shows no spinner when state is result", () => {
  const { container } = render(
    <ToolInvocationBadge
      tool={{ toolName: "str_replace_editor", state: "result", args: { command: "create", path: "App.jsx" }, result: "ok" }}
    />
  );
  expect(container.querySelector(".animate-spin")).toBeNull();
});
