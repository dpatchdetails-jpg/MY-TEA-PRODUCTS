import React, { useMemo, useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// ===============================
// FINAL REAL BUSINESS SYSTEM (SIMULATED BACKEND)
// ===============================

const API = {
  login: async (username, password) => {
    return new Promise((res) => {
      setTimeout(() => {
        if (username === "admin" && password === "1234") {
          res({ role: "admin", token: "admin-token" });
        } else {
          res({ role: "customer", token: "user-token" });
        }
      }, 500);
    });
  },

  pay: async (amount) => {
    return new Promise((res) => {
      setTimeout(() => {
        res({ success: true, paymentId: "PAY" + Date.now() });
      }, 800);
    });
  }
};

export default function MyTeaProductsFINAL() {
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState("");
  const [orders, setOrders] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);

  const [login, setLogin] = useState({ username: "", password: "" });
  const [form, setForm] = useState({ name: "", phone: "", address: "" });

  const [products, setProducts] = useState([
    { id: 1, name: "Masala Tea Powder", price: 120, category: "Spiced", stock: 25 },
    { id: 2, name: "Green Tea", price: 150, category: "Healthy", stock: 40 },
    { id: 3, name: "Lemon Tea", price: 130, category: "Flavored", stock: 30 },
    { id: 4, name: "Ginger Tea", price: 140, category: "Ayurvedic", stock: 20 }
  ]);

  useEffect(() => {
    const c = localStorage.getItem("cart");
    const o = localStorage.getItem("orders");
    if (c) setCart(JSON.parse(c));
    if (o) setOrders(JSON.parse(o));
  }, []);

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem("orders", JSON.stringify(orders));
  }, [orders]);

  const filteredProducts = useMemo(() => {
    return products.filter(p =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase())
    );
  }, [search, products]);

  const total = cart.reduce((s, i) => s + i.price, 0);

  const addToCart = (p) => setCart([...cart, p]);
  const removeFromCart = (i) => setCart(cart.filter((_, idx) => idx !== i));

  // LOGIN
  const handleLogin = async () => {
    setLoading(true);
    const res = await API.login(login.username, login.password);
    setUser(res);
    setLoading(false);
  };

  // PAYMENT + ORDER
  const placeOrder = async () => {
    setLoading(true);

    const payment = await API.pay(total);

    if (!payment.success) return;

    const newOrder = {
      id: Date.now(),
      items: cart,
      total,
      customer: form,
      paymentId: payment.paymentId,
      status: "Processing"
    };

    setOrders([...orders, newOrder]);

    // WhatsApp fallback
    const msg = `🛒 ORDER CONFIRMED\nName:${form.name}\nPhone:${form.phone}\nPayment:${payment.paymentId}\nTotal:₹${total}`;
    window.open(`https://wa.me/91XXXXXXXXXX?text=${encodeURIComponent(msg)}`);

    setCart([]);
    setLoading(false);
  };

  const updateStatus = (id, status) => {
    setOrders(orders.map(o => o.id === id ? { ...o, status } : o));
  };

  const addProduct = () => {
    setProducts([
      ...products,
      {
        id: Date.now(),
        name: "Premium Tea Special",
        price: 199,
        category: "New",
        stock: 50
      }
    ]);
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-orange-50">
        <div className="bg-white p-6 rounded-xl shadow w-80">
          <h2 className="font-bold text-xl mb-3">Login System</h2>
          <Input placeholder="Username" onChange={e => setLogin({...login, username: e.target.value})} />
          <Input type="password" className="mt-2" placeholder="Password" onChange={e => setLogin({...login, password: e.target.value})} />
          <Button className="w-full mt-3" onClick={handleLogin}>
            {loading ? "Loading..." : "Login"}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 to-white p-6">

      <div className="text-center mb-6">
        <h1 className="text-4xl font-bold text-orange-700">
          My Tea Products FINAL BUSINESS SYSTEM 🚀
        </h1>
        <p>Real Startup Level E-Commerce + Payment Simulation</p>
        <Button className="mt-3" onClick={() => setUser(null)}>Logout</Button>
      </div>

      <Input placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)} />

      <div className="grid md:grid-cols-3 gap-4 mt-4">
        {filteredProducts.map(p => (
          <Card key={p.id}>
            <CardContent className="p-4">
              <h2 className="font-bold">{p.name}</h2>
              <p>₹{p.price}</p>
              <Button className="w-full mt-2" onClick={() => addToCart(p)}>
                Add to Cart
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-6 bg-white p-4 rounded-xl shadow">
        <h2 className="font-bold">Cart</h2>
        {cart.map((c, i) => (
          <div key={i} className="flex justify-between">
            <span>{c.name}</span>
            <button onClick={() => removeFromCart(i)}>X</button>
          </div>
        ))}
        <p className="font-bold mt-2">Total: ₹{total}</p>
      </div>

      <div className="mt-6 bg-orange-100 p-4 rounded-xl">
        <Input placeholder="Name" onChange={e => setForm({...form, name: e.target.value})} />
        <Input placeholder="Phone" className="mt-2" onChange={e => setForm({...form, phone: e.target.value})} />
        <Input placeholder="Address" className="mt-2" onChange={e => setForm({...form, address: e.target.value})} />

        <Button className="w-full mt-3" onClick={placeOrder}>
          💳 Pay & Place Order
        </Button>
      </div>

      {user.role === "admin" && (
        <div className="mt-8 bg-gray-100 p-4 rounded-xl">
          <h2 className="font-bold">Admin Dashboard</h2>

          <Button className="mt-2" onClick={addProduct}>+ Add Product</Button>

          <h3 className="mt-4 font-bold">Orders</h3>

          {orders.map(o => (
            <div key={o.id} className="border p-2 mt-2">
              <p>{o.customer.name} - ₹{o.total}</p>
              <p>Payment: {o.paymentId}</p>
              <p>Status: {o.status}</p>

              <Button className="mt-1" onClick={() => updateStatus(o.id, "Shipped 🚚")}>Ship</Button>
              <Button className="mt-1 ml-2" onClick={() => updateStatus(o.id, "Delivered 📦")}>Deliver</Button>
            </div>
          ))}
        </div>
      )}

      <div className="text-center mt-10 text-gray-500">
        © 2026 My Tea Products FINAL SYSTEM | Built for Real Business
      </div>

    </div>
  );
}
