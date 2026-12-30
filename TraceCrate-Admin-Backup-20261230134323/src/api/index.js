import { request } from "./client";

export const authApi = {
  login: (body) => request("/admin/auth/login", { method: "POST", body }),
  logout: () => request("/admin/auth/logout", { method: "POST" }),
};

export const resourceApi = (name) => {
  const base = `/admin/${name}`;
  return {
    list: (params) => request(`${base}?${new URLSearchParams(params)}`),
    show: (id) => request(`${base}/${id}`),
    create: (body) => request(base, { method: "POST", body }),
    update: (id, body) => request(`${base}/${id}`, { method: "PUT", body }),
    status: (id, is_active) =>
      request(`${base}/${id}/status`, { method: "PATCH", body: { is_active } }),
    remove: (id) => request(`${base}/${id}`, { method: "DELETE" }),
  };
};
