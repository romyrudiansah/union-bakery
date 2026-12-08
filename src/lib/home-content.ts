export const HOME_CONTENT = {
  hero: {
    title: "Handcrafted delights for every occasion. Made fresh daily.",
    cta: { label: "Shop cakes", href: "/shop" },
    secondaryCta: { label: "Group orders", href: "#group-order" },
    image: {
      src: "/home/hero.jpg",
      alt: "Slice of layered Union Bakery cake with the whole cake and branded box behind it",
    },
  },
  signature: {
    title: "Our signature cakes",
    cta: { label: "Shop now", href: "/shop" },
    productCount: 4,
  },
  quality: {
    title: "Union made is well made",
    description:
      "Our cakes are crafted with premium ingredients to guarantee quality in every bite.",
    image: {
      src: "/home/quality.jpg",
      alt: "Tall frosted cake with fruit and gold leaf, with a plated slice in front",
    },
  },
  groupOrder: {
    id: "group-order",
    title: "Group order",
    description:
      "Whether you're treating clients or celebrating a company milestone, our cakes are sure to impress. We offer a variety of sizes to suit any occasion.",
    cta: { label: "Discover more", href: "https://wa.me/6288211573980" },
    image: {
      src: "/home/group-order.jpg",
      alt: "Pistachio and raspberry tart slice with the whole tart and a Union Bakery box",
    },
  },
} as const
