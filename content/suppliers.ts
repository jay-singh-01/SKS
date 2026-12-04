import data from "./suppliers.json";
export type Supplier = { id: string; name: string; credit: string; knownFor: string; site: string; permission: "granted" | "pending" };
export const suppliers = data as unknown as Supplier[];
export const supplierById = (id: string) => suppliers.find((s) => s.id === id);
