import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ClientType } from "../clients.constants";
import type { Client } from "../clients.types";
import { createClient, listClients } from "../services/clients.service";
import { ClientList } from "./client-list";

vi.mock("../services/clients.service");

const CLIENT: Client = {
  id: "client-1",
  name: "App",
  type: ClientType.CONFIDENTIAL,
  redirectUris: ["https://app.test/cb"],
  postLogoutRedirectUris: [],
  createdAt: "2026-12-31T00:00:00.000Z",
  updatedAt: "2026-12-31T00:00:00.000Z",
};

describe("ClientList", () => {
  beforeEach(() => {
    vi.mocked(listClients).mockResolvedValue([]);
  });

  it("shows the secret of a new client, then drops it", async () => {
    vi.mocked(createClient).mockResolvedValue({ client: CLIENT, secret: "the-secret" });
    render(
      <QueryClientProvider client={new QueryClient()}>
        <ClientList />
      </QueryClientProvider>,
    );

    await userEvent.click(screen.getByRole("button", { name: "New client" }));
    await userEvent.type(screen.getByLabelText("Name"), "App");
    await userEvent.type(screen.getByLabelText("Redirect URLs"), "https://app.test/cb");
    await userEvent.click(screen.getByRole("button", { name: "Create" }));

    expect(await screen.findByLabelText("Client secret")).toHaveValue("the-secret");
    expect(vi.mocked(createClient).mock.calls[0][0]).toEqual({
      name: "App",
      type: ClientType.CONFIDENTIAL,
      redirectUris: ["https://app.test/cb"],
      postLogoutRedirectUris: [],
    });

    await userEvent.keyboard("{Escape}");
    expect(screen.queryByDisplayValue("the-secret")).not.toBeInTheDocument();
  });
});
