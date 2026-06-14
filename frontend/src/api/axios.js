import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000",
  headers: { "Content-Type": "application/json" },
});

export const getProducts    = ()      => api.get("/products");
export const getProduct     = (id)    => api.get(`/products/${id}`);
export const createProduct  = (data)  => api.post("/products", data);
export const updateProduct  = (id, d) => api.put(`/products/${id}`, d);
export const deleteProduct  = (id)    => api.delete(`/products/${id}`);

export const getCustomers   = ()      => api.get("/customers");
export const getCustomer    = (id)    => api.get(`/customers/${id}`);
export const createCustomer = (data)  => api.post("/customers", data);
export const deleteCustomer = (id)    => api.delete(`/customers/${id}`);

export const getOrders      = ()      => api.get("/orders");
export const getOrder       = (id)    => api.get(`/orders/${id}`);
export const createOrder    = (data)  => api.post("/orders", data);
export const deleteOrder    = (id)    => api.delete(`/orders/${id}`);

export const getDashboard   = ()      => api.get("/dashboard");

export default api;
