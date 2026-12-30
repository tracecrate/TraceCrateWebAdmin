const BASE = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api/v1";
export const token = {
  get: () => sessionStorage.getItem("tc_token"),
  set: (t) => sessionStorage.setItem("tc_token", t),
  clear: () => sessionStorage.removeItem("tc_token"),
};

const send = (path, { method = "GET", body } = {}) =>
  fetch(BASE + path, {
    method: ["PUT", "PATCH", "DELETE"].includes(method.toUpperCase()) ? "POST" : method,
    headers: {
      Accept: "application/json",
      ...(["PUT", "PATCH", "DELETE"].includes(method.toUpperCase()) && {
        "X-HTTP-Method-Override": method.toUpperCase()
      }),
      ...(body &&
        !(body instanceof FormData) && { "Content-Type": "application/json" }),
      ...(token.get() && { Authorization: `Bearer ${token.get()}` }),
    },
    body: body instanceof FormData ? body : body && JSON.stringify(body),
  });

let refreshing;
const refresh = () =>
  (refreshing ??= send("/admin/auth/refresh", { method: "POST" })
    .then(async (r) => {
      if (!r.ok) return false;
      token.set((await r.json()).access_token);
      return true;
    })
    .finally(() => (refreshing = null)));

export async function request(path, options) {
  let res = await send(path, options);
  if (res.status === 401 && !path.endsWith("/login")) {
    if (await refresh()) res = await send(path, options);
    else {
      token.clear();
      window.dispatchEvent(new Event("tc:logout"));
    }
  }
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) {
    const error = new Error(data?.message || "Request failed");
    error.fields = data?.errors || {};
    throw error;
  }
  return data;
}

