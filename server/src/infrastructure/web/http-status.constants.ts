export const HTTP_STATUS = {
  created: 201,
  noContent: 204,
  badRequest: 400,
  unauthorized: 401,
  forbidden: 403,
  notFound: 404,
  conflict: 409,
  gone: 410,
  contentTooLarge: 413,
  serverError: 500,
} as const;
