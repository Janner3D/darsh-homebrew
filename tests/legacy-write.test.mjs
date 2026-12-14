import { expect, it } from "vitest";
import { installFakeFoundry } from "./fake-foundry.mjs";
import { readStore, saveCreation, serializeWrite } from "../module/scripts/adapter/store.mjs";

it("takes a fresh snapshot for each concurrent setting write, even after a failed write", async () => {
  installFakeFoundry();
  const jobs = ["qa-a", "qa-b", "fail", "qa-c", "qa-d"].map(id => serializeWrite(async () => {
    if ( id === "fail" ) throw new Error("expected");
    await saveCreation(id, { name: id, uuid: "Item." + id, recipes: [] });
  }));
  const results = await Promise.allSettled(jobs);
  expect(results.filter(r => r.status === "rejected")).toHaveLength(1);
  expect(Object.keys(readStore().entries)).toEqual(["qa-a", "qa-b", "qa-c", "qa-d"]);
});
