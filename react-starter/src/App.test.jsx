import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import App from "./App.jsx";
import { loadTasks, saveTasks } from "./storage.js";

beforeEach(() => localStorage.clear());
afterEach(cleanup);

function addTask(title) {
  fireEvent.change(screen.getByPlaceholderText("What needs doing?"), { target: { value: title } });
  fireEvent.click(screen.getByRole("button", { name: "Add" }));
}

describe("App", () => {
  it("adds, completes, filters and removes tasks", () => {
    render(<App />);
    addTask("Deploy on Galon");
    addTask("Write tests");
    expect(screen.getByRole("status").textContent).toBe("2 open tasks");

    fireEvent.click(screen.getByRole("checkbox", { name: "Deploy on Galon" }));
    expect(screen.getByRole("status").textContent).toBe("1 open task");

    fireEvent.click(screen.getByRole("button", { name: "done" }));
    expect(screen.queryByText("Write tests")).toBeNull();
    expect(screen.getByText("Deploy on Galon")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "all" }));
    fireEvent.click(screen.getByRole("button", { name: "Remove Write tests" }));
    expect(screen.queryByText("Write tests")).toBeNull();
  });

  it("ignores empty titles and trims long ones", () => {
    render(<App />);
    addTask("   ");
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
    addTask("x".repeat(500));
    expect(screen.getAllByRole("listitem")[0].textContent.length).toBeLessThanOrEqual(121);
  });

  it("keeps tasks across reloads", () => {
    const { unmount } = render(<App />);
    addTask("Persist me");
    unmount();
    render(<App />);
    expect(screen.getByText("Persist me")).toBeTruthy();
  });
});

describe("storage", () => {
  it("survives corrupt or hostile data", () => {
    const store = { getItem: () => "{not json", setItem: () => { throw new Error("full"); } };
    expect(loadTasks(store)).toEqual([]);
    expect(() => saveTasks([{ title: "a" }], store)).not.toThrow();
    const odd = { getItem: () => JSON.stringify([{ title: 1 }, null, { title: "ok", done: false }]) };
    expect(loadTasks(odd)).toEqual([{ title: "ok", done: false }]);
  });
});
