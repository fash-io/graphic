import BrandStory from "./home/brand-story";
import ClosingCampaign from "./home/closing-campaign";
import CollectionIntro from "./home/collection-intro";
import CreatorSpotlight from "./home/creator-spotlight";
import FeaturedProducts from "./home/featured-products";
import HomeHero from "./home/hero";
import NewsletterSignup from "./home/newsletter-signup";
import WornByYou from "./home/worn-by-you";

export default function GraphicStorefront() {
  return (
    <main className="overflow-hidden bg-paper">
      <HomeHero />
      <CollectionIntro />
      <FeaturedProducts />
      <BrandStory />
      <WornByYou />
      <CreatorSpotlight />
      <ClosingCampaign />
      <NewsletterSignup />
    </main>
  );
}
