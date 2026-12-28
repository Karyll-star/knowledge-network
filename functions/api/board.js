import { getBoard, json } from "./_lib.js";
export const onRequestGet = async ({ request, env }) => json(await getBoard(env.DB), 200, request, true);
