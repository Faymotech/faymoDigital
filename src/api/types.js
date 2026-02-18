/**
 * StandardApiResponse<T> from Banking.API - camelCase JSON.
 */
export function parseStandardResponse(json) {
  return {
    success: Boolean(json?.success),
    message: json?.message ?? null,
    data: json?.data ?? null,
    error: json?.error ?? null,
  };
}

/** Auth API types */
export const AuthApi = {
  loginRequest: (username, password) => ({ username, password }),
  refreshRequest: (refreshToken) => ({ refreshToken }),
};
