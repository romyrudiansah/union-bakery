import { CartButton } from "@/components/cart/cart-button"
import { CartDrawer } from "@/components/cart/cart-drawer"
import { getCurrentCart } from "@/lib/cart-session"

export async function CartButtonSlot() {
  const cart = await getCurrentCart()
  return <CartButton count={cart?.totalQuantity ?? 0} />
}

export async function CartDrawerSlot() {
  const cart = await getCurrentCart()
  return <CartDrawer cart={cart} />
}
