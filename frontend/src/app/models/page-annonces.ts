import { Annonce } from "./annonce";

export interface PageAnnonces {
  items: Annonce[];
  page: number;
  totalPages: number;
  total: number;
}
