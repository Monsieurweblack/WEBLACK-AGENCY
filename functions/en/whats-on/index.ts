/** Clôture des annonces à la date limite sur la page « En ce moment » — voir functions/lib/opportunities.ts. */
import { gateOpportunities } from "../../lib/opportunities.ts";

export const onRequestGet: PagesFunction = (ctx) => gateOpportunities({ request: ctx.request, next: () => ctx.next!() });
