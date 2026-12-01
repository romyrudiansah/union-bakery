const CDN = "https://cdn.shopify.com/s/files/1/0745/6371/5346/files"

export const HOME_CONTENT = {
  hero: {
    title: "Handcrafted delights for every occasion. Made fresh daily.",
    image: {
      src: `${CDN}/WholeEsTelerCake.jpg?v=1766363472`,
      alt: "Es Teler cake with pandan chiffon layers and fresh jackfruit",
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
      src: `${CDN}/NutellaFerreroCake.jpg?v=1766363468`,
      alt: "Nutella Ferrero cake topped with chocolate pralines",
    },
  },
  groupOrder: {
    id: "group-order",
    title: "Group order",
    description:
      "Whether you're treating clients or celebrating a company milestone, our cakes are sure to impress. We offer a variety of sizes to suit any occasion.",
    cta: { label: "Discover more", href: "https://wa.me/6288211573980" },
    image: {
      src: `${CDN}/Birthday_Cake_with_wording.jpg?v=1766363470`,
      alt: "Classic birthday cake with a personalised wording",
    },
  },
} as const
