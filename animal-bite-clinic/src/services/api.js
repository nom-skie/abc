import axios from "axios";

const TOKEN_KEY = "abc_token";
const USER_KEY = "abc_user";

export const auth = {
  getToken: () => sessionStorage.getItem(TOKEN_KEY),
  getUser: () => {
    try {
      return JSON.parse(sessionStorage.getItem(USER_KEY));
    } catch {
      return null;
    }
  },
  setSession: (token, user) => {
    sessionStorage.setItem(TOKEN_KEY, token);
    sessionStorage.setItem(USER_KEY, JSON.stringify(user));
  },
  clear: () => {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
  },
};

let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => {
  onUnauthorized = fn;
};

const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

http.interceptors.request.use((config) => {
  const token = auth.getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

http.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && auth.getToken()) {
      auth.clear();
      onUnauthorized();
    }
    const message =
      err.response?.data?.message ||
      (err.request ? "Cannot reach the server" : err.message);
    return Promise.reject(new Error(message));
  },
);

const get = (url) => http.get(url).then((r) => r.data);
const post = (url, data) => http.post(url, data).then((r) => r.data);
const patch = (url, data) => http.patch(url, data).then((r) => r.data);
const del = (url) => http.delete(url).then(() => null);

export const api = {
  getLookups: () => get("/lookups"),
  getProvinces: () => get("/provinces"),
  getMunicipalities: (provinceId) =>
    get(`/provinces/${provinceId}/municipalities`),

  getPatients: () => get("/patients"),
  addPatient: (data) => post("/patients", data),
  updatePatient: (id, data) => patch(`/patients/${id}`, data),
  deletePatient: (id) => del(`/patients/${id}`),

  getExposures: () => get("/exposures"),
  addExposure: (data) => post("/exposures", data),
  updateExposure: (id, data) => patch(`/exposures/${id}`, data),
  deleteExposure: (id) => del(`/exposures/${id}`),

  getAppointments: () => get("/appointments"),
  addAppointment: (data) => post("/appointments", data),
  updateAppointment: (id, data) => patch(`/appointments/${id}`, data),
  deleteAppointment: (id) => del(`/appointments/${id}`),

  getBills: () => get("/bills"),
  addBill: (data) => post("/bills", data),
  updateBill: (id, data) => patch(`/bills/${id}`, data),
  deleteBill: (id) => del(`/bills/${id}`),

  getUsers: () => get("/users"),
  addUser: (data) => post("/users", data),
  deleteUser: (id) => del(`/users/${id}`),

  login: (username, password) => post("/auth/login", { username, password }),
  logout: () => post("/auth/logout"),
  getLogs: (params) => http.get("/logs", { params }).then((r) => r.data),
};
