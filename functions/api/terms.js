import { getTerms, json } from "./_lib.js";
export const onRequestGet = async ({ request, env }) => json({ terms: await getTerms(env.DB) }, 200, request, true);
