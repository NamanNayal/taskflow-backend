export const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'TaskFlow API',
    version: '1.0.0',
    description: 'Multi-tenant project and task management system.',
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Local Development Server',
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
      orgIdHeader: {
        type: 'apiKey',
        in: 'header',
        name: 'x-org-id',
        description: 'Organization ID for multi-tenant isolation',
      },
    },
  },
  security: [
    {
      bearerAuth: [],
      orgIdHeader: [],
    },
  ],
  paths: {
    '/auth/login': {
      post: {
        summary: 'Login user',
        tags: ['Authentication'],
        security: [], // No auth required for login
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  email: { type: 'string' },
                  password: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Successful login' },
          401: { description: 'Invalid credentials' },
        },
      },
    },
    '/tasks/{id}/assign': {
      post: {
        summary: 'Assign a user to a task (Triggers background email)',
        tags: ['Tasks'],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  assignee_id: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Task assigned and email queued' },
          400: { description: 'Assignee not in organization' },
          409: { description: 'User already assigned' },
        },
      },
    },
    '/jobs/{id}': {
      get: {
        summary: 'Check background job status',
        tags: ['Background Jobs'],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: {
          200: { description: 'Returns job status' },
          404: { description: 'Job not found' },
        },
      },
    },
  },
};