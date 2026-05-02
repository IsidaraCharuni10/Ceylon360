import Story from "@/server/models/Story";

const STORY_SEEDS = [
  {
    title: "The Living Art of Sri Lankan Batik",
    slug: "the-living-art-of-sri-lankan-batik",
    type: "article",
    tag: "Heritage",
    readMins: 5,
    excerpt:
      "Discover the ancient art of batik making, a tradition passed down through generations of Sri Lankan artisans.",
    content:
      "Batik in Sri Lanka is a living heritage that blends wax-resist techniques, hand-drawn motifs, and natural inspiration. Across generations, artisan families have preserved the process from fabric preparation and waxing to layering color and final finishing. Today, modern artists continue this tradition while introducing contemporary styles that still respect its cultural roots.",
    coverImage: "/assets/story-hero.jpg",
    authorName: "Administrator",
    authorAvatar: "/assets/artisan-1.jpg",
    createdByRole: "admin",
    isFeatured: true,
    status: "Published",
    isSeed: true,
  },
  {
    title: "Masks of Ambalangoda: Guardians of Tradition",
    slug: "masks-of-ambalangoda",
    type: "article",
    tag: "Craftsmanship",
    readMins: 6,
    excerpt:
      "The traditional mask carvers of Ambalangoda have been creating ritual masks for centuries.",
    content:
      "Ambalangoda mask carving remains one of Sri Lanka's most symbolic craft traditions. Artisans transform carefully selected wood into expressive forms used in dance, healing rituals, and cultural storytelling. Each mask carries meaning through its color, carving details, and character references rooted in local folklore.",
    coverImage: "/assets/masks-category.jpg",
    authorName: "Administrator",
    authorAvatar: "/assets/artisan-2.jpg",
    createdByRole: "admin",
    status: "Published",
    isSeed: true,
  },
  {
    title: "Clay and Fire: The Potter’s Art in Sri Lanka",
    slug: "clay-and-fire",
    type: "article",
    tag: "Artisan Spotlight",
    readMins: 5,
    excerpt:
      "From ancient cooking vessels to modern decorative pieces, Sri Lankan pottery reflects the island’s connection to the earth.",
    content:
      "Pottery in Sri Lanka combines practical function with artistic expression. From hand-shaping clay and wheel work to firing and finishing, artisans follow deeply local methods adapted to regional materials. Contemporary studios and village potters alike continue to innovate while preserving enduring forms and motifs.",
    coverImage: "/assets/pottery-category.jpg",
    authorName: "Administrator",
    authorAvatar: "/assets/artisan-3.jpg",
    createdByRole: "admin",
    status: "Published",
    isSeed: true,
  },
  {
    title: "Weaving Dreams: The Dumbara Mat Legacy",
    slug: "weaving-dreams-dumbara",
    type: "article",
    tag: "Heritage",
    readMins: 7,
    excerpt:
      "In the misty hills of Dumbara, weavers continue a tradition that dates back to the Kandyan Kingdom.",
    content:
      "Dumbara weaving is known for geometric patterns and painstaking hand techniques. Families pass down loom knowledge and design language through observation and practice. These textiles and mats remain important cultural objects and a source of livelihood for artisan communities.",
    coverImage: "/assets/handloom-category.jpg",
    authorName: "Administrator",
    authorAvatar: "/assets/artisan-1.jpg",
    createdByRole: "admin",
    status: "Published",
    isSeed: true,
  },
  {
    title: "A Day with a Batik Artist",
    slug: "a-day-with-a-batik-artist",
    type: "video",
    tag: "Documentary",
    duration: "12:34",
    excerpt: "An inside look at tools, process, and craft discipline in a batik workshop.",
    content:
      "This documentary follows a typical day in a Sri Lankan batik studio, from sketching and waxing to dyeing and final detailing.",
    coverImage: "/assets/batik-category.jpg",
    authorName: "Administrator",
    authorAvatar: "/assets/artisan-1.jpg",
    createdByRole: "admin",
    status: "Published",
    isSeed: true,
  },
  {
    title: "Mask Making: From Tree to Temple",
    slug: "mask-making-from-tree-to-temple",
    type: "video",
    tag: "Documentary",
    duration: "18:22",
    excerpt: "Follow the complete mask-making journey from wood selection to ceremonial use.",
    content:
      "A visual journey through carving, painting, and symbolism in traditional Ambalangoda mask making.",
    coverImage: "/assets/masks-category.jpg",
    authorName: "Administrator",
    authorAvatar: "/assets/artisan-2.jpg",
    createdByRole: "admin",
    status: "Published",
    isSeed: true,
  },
  {
    title: "The Women Potters of Negombo",
    slug: "the-women-potters-of-negombo",
    type: "video",
    tag: "Documentary",
    duration: "15:47",
    excerpt: "Stories of women preserving clay craft traditions in coastal Sri Lanka.",
    content:
      "This film highlights the role of women potters, their community knowledge, and their contribution to preserving local craftsmanship.",
    coverImage: "/assets/pottery-category.jpg",
    authorName: "Administrator",
    authorAvatar: "/assets/artisan-3.jpg",
    createdByRole: "admin",
    status: "Published",
    isSeed: true,
  },
];

export async function seedStoriesIfEmpty() {
  const count = await Story.countDocuments();
  if (count > 0) return;
  await Story.insertMany(STORY_SEEDS);
}
