import serverlessExpress from "@codegenie/serverless-express";
import { app } from "../app.js";

const handleRequest = serverlessExpress({ app });

export async function handler(event, context) {
  const token = process.env.API_ORIGIN_TOKEN;
  if (!token || event.headers?.["x-devboard-origin"] !== token) {
    return { statusCode: 403, body: "Forbidden" };
  }
  delete event.headers["x-devboard-origin"];
  return handleRequest(event, context);
}
