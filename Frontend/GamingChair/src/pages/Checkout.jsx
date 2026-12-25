import { useState } from "react";
import { api, money } from "../api/api";
import Page from "../components/ui/Page";
import Form from "../components/ui/Form";
import FieldRow from "../components/ui/FieldRow";
import Input from "../components/ui/Input";
import Textarea from "../components/ui/Textarea";
import Button from "../components/ui/Button";
import Notice from "../components/ui/Notice";
import SplitLayout from "../components/ui/SplitLayout";
import PaymentMethods from "../components/checkout/PaymentMethods";
import OrderSummary from "../components/checkout/OrderSummary";
import KhqrPayment from "../components/checkout/KhqrPayment";

export default function Checkout({ cart, customer, onPlaced }) {
  const [a, setA] = useState({
    full_name: `${customer.first_name} ${customer.last_name}`,
    phone: customer.phone || "",
    address_line1: "",
    address_line2: "",
    city: "",
    state: "",
    postal_code: "",
    country: "Cambodia",
  });
  const [method, setMethod] = useState("cash_on_delivery");
  const [notes, setNotes] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState(null); // the order waiting for the KHQR payment
  const set = (k) => (e) => setA({ ...a, [k]: e.target.value });

  // order created and waiting for payment → show the QR next to the summary
  if (pending) {
    const editOrder = async () => {
      try {
        await api.cancelUnpaid(pending.id, customer.id);
        setPending(null);
      } catch (ex) {
        setErr(ex.message);
      }
    };
    return (
      <Page>
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
            <div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Pay for your order
              </h1>
              <p className="mt-1 text-sm text-muted">
                Scan the KHQR code to complete your payment, or cancel to update
                your details.
              </p>
            </div>
            <a
              href="#/cart"
              className="text-sm text-muted transition hover:underline"
            >
              Back to cart
            </a>
          </div>

          {err && (
            <div className="mb-6">
              <Notice>{err}</Notice>
            </div>
          )}

          <div className="rounded-2xl border border-white/10 bg-surface/50 p-4 sm:p-6">
            <SplitLayout>
              <KhqrPayment
                order={pending}
                customer={customer}
                onPaid={() => onPlaced(pending)}
                onEdit={editOrder}
              />
              <OrderSummary cart={cart} />
            </SplitLayout>
          </div>
        </div>
      </Page>
    );
  }

  if (cart.items.length === 0) {
    return (
      <Page>
        <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
          <div className="rounded-2xl border border-white/10 bg-surface/60 px-6 py-14 text-center">
            <p className="text-base font-medium">Your cart is empty.</p>
            <p className="mt-1 text-sm text-muted">
              Add ergonomic or gaming chairs from ERGO LAB before proceeding to
              checkout.
            </p>
            <div className="mt-6">
              <Button as="a" href="#/">
                Keep shopping
              </Button>
            </div>
          </div>
        </div>
      </Page>
    );
  }

  const place = async (e) => {
    e.preventDefault();
    setErr("");
    setBusy(true);
    try {
      const normalizedAddress = {
        ...a,
        postal_code: a.postal_code.trim() ? a.postal_code.trim() : null,
      };
      const order = await api.checkout({
        customer_id: customer.id,
        cart_id: Number(localStorage.getItem("cart_id")),
        payment_method: method,
        notes: notes || null,
        address: normalizedAddress,
      });
      if (method === "khqr")
        setPending(order); // KHQR → show the QR here
      else onPlaced(order);
    } catch (ex) {
      setErr(ex.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Page>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2 border-b border-white/10 pb-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Checkout
            </h1>
            <p className="mt-1 text-sm text-muted">
              Enter your delivery details and choose your preferred payment
              method.
            </p>
          </div>
          <a
            href="#/cart"
            className="text-sm  transition hover:underline px-6 py-2 rounded-xl bg-[#0741ab] text-white hover:bg-[#0a5bcf]"
          >
            Edit cart
          </a>
        </div>

        <SplitLayout>
          <div className="rounded-2xl border border-white/10 bg-surface/60 p-5 sm:p-6">
            <Form onSubmit={place}>
              <div className="space-y-6">
                {/* Shipping Details Section */}
                <section className="space-y-4">
                  <h3 className="border-b border-white/10 pb-2 text-base font-semibold">
                    Shipping address
                  </h3>
                  <FieldRow>
                    <Input
                      placeholder="Full name"
                      value={a.full_name}
                      onChange={set("full_name")}
                      required
                    />
                    <Input
                      placeholder="Phone"
                      value={a.phone}
                      onChange={set("phone")}
                      required
                    />
                  </FieldRow>
                  <Input
                    placeholder="Address line 1 (house, street)"
                    value={a.address_line1}
                    onChange={set("address_line1")}
                    required
                  />
                  <Input
                    placeholder="Address line 2 (optional)"
                    value={a.address_line2}
                    onChange={set("address_line2")}
                  />
                  <FieldRow>
                    <Input
                      placeholder="City"
                      value={a.city}
                      onChange={set("city")}
                      required
                    />
                    <Input
                      placeholder="Province / State"
                      value={a.state}
                      onChange={set("state")}
                    />
                  </FieldRow>
                  <FieldRow>
                    <Input
                      placeholder="Postal code (optional)"
                      value={a.postal_code}
                      onChange={set("postal_code")}
                      required
                    />
                    <Input
                      placeholder="Country"
                      value={a.country}
                      onChange={set("country")}
                    />
                  </FieldRow>
                </section>

                {/* Payment Method Section */}
                <section className="space-y-3 border-t border-white/10 pt-5">
                  <h3 className="text-base font-semibold">Payment method</h3>
                  <PaymentMethods method={method} setMethod={setMethod} />
                </section>

                {/* Order Notes Section */}
                <section className="space-y-2 border-t border-slate-200 pt-5 [&_textarea]:w-full">
                  <h3 className="text-base font-semibold">Delivery notes</h3>
                  <Textarea
                    rows={3}
                    placeholder="Notes for the seller (optional)"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </section>

                {err && <Notice>{err}</Notice>}

                <div className="pt-2">
                  <Button disabled={busy} className="w-full justify-center">
                    {busy ? (
                      "Placing order…"
                    ) : (
                      <span className="flex items-center justify-center gap-2">
                        <img
                          src={
                            method === "khqr" ? "/khqr.png" : "/delivery.svg"
                          }
                          alt=""
                          className="h-8 w-12 shrink-0 rounded bg-white object-contain p-0.5"
                        />
                        {method === "khqr" ? "Pay with KHQR" : "Place order"} ·{" "}
                        {money(cart.total)}
                      </span>
                    )}
                  </Button>
                </div>
              </div>
            </Form>
          </div>

          <div className="rounded-2xl border border-white/10 bg-surface/80 p-5 sm:p-6">
            <OrderSummary cart={cart} editable />
          </div>
        </SplitLayout>
      </div>
    </Page>
  );
}
