import { z } from "zod";
import {
  OpenAPIRegistry,
  OpenApiGeneratorV31,
  extendZodWithOpenApi,
} from "@asteasolutions/zod-to-openapi";

extendZodWithOpenApi(z); // needed on Zod v3 (check README for v4)

export const registry = new OpenAPIRegistry();

// Reuse the same schema your controller validates with
const createAvatarSchema = z.object({
  name: z.string().min(1),
});

registry.registerPath({
  method: "post",
  path: "/api/v1/avatars",
  tags: ["Avatars"],
  summary: "Create an avatar",
  request: {
    body: {
      required: true,
      content: { "multipart/form-data": { schema: createAvatarSchema } },
    },
  },
  responses: {
    201: { description: "Avatar created" },
    400: { description: "Validation error" },
  },
});

registry.registerPath({
  method: "get",
  path: "/api/healthCheck",
  tags: ["System"],
  summary: "Health check",
  responses: { 200: { description: "Server is healthy" } },
});

export function generateOpenApiDocument() {
  return new OpenApiGeneratorV31(registry.definitions).generateDocument({
    openapi: "3.1.0",
    info: { title: "My API", version: "1.0.0" },
    servers: [{ url: `http://localhost:${process.env.PORT || 3001}` }],
  });
}