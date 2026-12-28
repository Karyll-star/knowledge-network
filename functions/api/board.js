import { getBoard, json } from "./_lib.js";
export const onRequestGet = async ({ env }) => json(await getBoard(env.DB));
