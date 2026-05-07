export type UserRole = "USER" | "ADMIN";
export type OrderStatus = "PENDING" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED";

export interface CartItemWithProduct {
  id: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    price: number;
    image: string;
    stock: number;
  };
}

export interface OrderWithItems {
  id: string;
  status: string;
  total: number;
  address: string;
  phone: string;
  createdAt: Date;
  items: {
    id: string;
    quantity: number;
    price: number;
    product: { name: string; image: string };
  }[];
}
