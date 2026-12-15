import serverlessExpress from "@codegenie/serverless-express";
import { app } from "../app.js";

const handleRequest = serverlessExpress({ app });

export async function handler(event, context) {
  return handleRequest(event, context);
}
