import { getBoard, json } from "./_lib.js";
export const onRequestGet = async ({ env }) => json({ terms: (await getBoard(env.DB)).terms });
