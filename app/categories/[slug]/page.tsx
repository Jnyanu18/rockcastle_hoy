import { notFound, permanentRedirect } from "next/navigation";
import { getSiteData } from "@/lib/site-store";
import { publicData } from "@/lib/site-data";
import PortfolioDetail, { Gallery } from "@/components/PortfolioDetail";

type Props = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

async function categoryFor({ params }: Props) {
  const { slug } = await params;
  const data = publicData(await getSiteData());
  const category = data.categories.find(item => item.slug === slug);
  if (category) return { category, data };
  const alias = data.categories.find(item => item.aliases?.includes(slug));
  if (alias) permanentRedirect(`/categories/${alias.slug}`);
  return notFound();
}

export async function generateMetadata(props: Props) {
  const { category } = await categoryFor(props);
  return { title: `${category.title} — Rock Castle`, description: category.shortDescription };
}

export default async function CategoryPage(props: Props) {
  const { category, data } = await categoryFor(props);
  return (
    <PortfolioDetail data={data}>
      <header className="portfolio-heading">
        <h1>{category.title}</h1>
        <div>
          <p>{category.shortDescription}</p>
          <p>{category.services}</p>
        </div>
      </header>
      <Gallery images={category.galleryImages.length ? category.galleryImages : [category.coverImage]} />
    </PortfolioDetail>
  );
}
