import { ArrowRight, Award, ChefHat, Flame, Leaf, ShieldCheck } from 'lucide-react';
import { DishImage } from '../components/DishImage';
import type { AppRoute } from '../types';

interface AboutPageProps {
  onNavigate: (route: AppRoute) => void;
}

const INTERIOR_IMG = '/src/assets/images/restaurant_interior_chefs_1796997686477.jpg';
const BIRYANI_IMG = '/src/assets/images/dish_royal_biryani_1796997687738.jpg';
const PIZZA_IMG = '/src/assets/images/dish_artisan_pizza_1796997685296.jpg';
const BURGER_IMG = '/src/assets/images/dish_gourmet_burger_1796997686313.jpg';

export function AboutPage({ onNavigate }: AboutPageProps) {
  const chefs = [
    {
      name: 'Chef Vikram Kapoor',
      role: 'Executive Culinary Director',
      bio: 'Trained in Lucknow and London, Chef Vikram leads FoodieHub’s copper-handi spice program, slow-roasting whole Kashmiri spices daily.',
    },
    {
      name: 'Chef Matteo Bellini',
      role: 'Wood-Fired & Fermentation Chef',
      bio: 'Master of 72-hour stone-milled sourdough and 850°F oak-fired pizza crusts topped with seasonal Californian dairy and herbs.',
    },
    {
      name: 'Chef Nadia Laurent',
      role: 'Pastry & Botanicals Lead',
      bio: 'Crafts Valrhona chocolate fondants, saffron-soaked desserts, and zero-proof botanical infusions balanced for dinner pairing.',
    },
  ];

  const signatureHighlights = [
    {
      title: 'Royal Saffron Chicken Dum Biryani',
      subtitle: 'Copper-Pot Slow Steam',
      description: 'Sealed beneath flaky pastry so aromatic basmati absorbs saffron milk, caramelized shallots, and tender spiced cuts.',
      image: BIRYANI_IMG,
    },
    {
      title: 'Truffle Burrata Margherita',
      subtitle: '72-Hour Oak-Fired Sourdough',
      description: 'Naturally leavened dough blistered to airy perfection and finished with cold Pugliese burrata and sweet basil.',
      image: PIZZA_IMG,
    },
    {
      title: 'Double Wagyu Brioche Burger',
      subtitle: 'House-Baked Brioche & Aged Cheddar',
      description: 'Seared Wagyu patties layered with 18-month cheddar and served alongside crisp rosemary truffle fries.',
      image: BURGER_IMG,
    },
  ];

  const pillars = [
    {
      icon: Flame,
      title: 'Cooked Strictly to Order',
      text: 'Nothing sits under heat lamps. Your pizza enters the oak oven and your biryani handi is unsealed moments before dispatch.',
    },
    {
      icon: Leaf,
      title: 'Single-Origin Ingredients',
      text: 'Direct-farm Californian greens, cold-pressed Tuscan olive oil, and whole heirloom spices ground every morning.',
    },
    {
      icon: Award,
      title: 'Verified Guest Accountability',
      text: 'Every dish rating on our site comes exclusively from guests who completed a real FoodieHub order.',
    },
    {
      icon: ShieldCheck,
      title: 'Transparent Kitchen Standards',
      text: 'Live order status updates from kitchen confirmation through courier handoff, with zero hidden fees.',
    },
  ];

  return (
    <div className="space-y-16 pb-16">
      {/* Restaurant Story Hero */}
      <section className="bg-[#0F281E] text-[#FAF8F3] py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold text-[#C6973F] tracking-wide">
              Established 2019 · San Francisco
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold leading-tight [text-wrap:balance]">
              Where Heritage Hearth Meets Modern Hospitality
            </h1>
            <p className="text-base text-[#D7E0DA] leading-relaxed">
              FoodieHub began with a simple conviction: comfort food deserves fine-dining craft. Inside our forest-green dining room on Maiden Lane, two culinary traditions share one open kitchen—the roaring oak-fired pizza hearth and the slow-simmering copper handi range.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('menu')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#C6973F] text-[#0F281E] text-sm font-semibold hover:bg-[#D5A74F] transition-colors"
            >
              <span>Explore the Menu</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden border border-[#285641] aspect-[16/10]">
              <DishImage
                src={INTERIOR_IMG}
                alt="FoodieHub restaurant interior with forest green velvet booths and chefs plating"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Our Chefs */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#B58428]">
            <ChefHat className="w-4 h-4" />
            <span>Culinary Leadership</span>
          </div>
          <h2 className="font-display text-3xl font-bold text-[#0F281E]">
            Meet Our Chefs
          </h2>
          <p className="text-sm text-[#4A5A52]">
            Three specialists leading separate stations in one synchronized open kitchen.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {chefs.map((chef, idx) => (
            <article
              key={chef.name}
              className="bg-white rounded-xl border border-[#E4DDD0] p-6 space-y-3"
            >
              <p className="font-mono-tabular text-xs font-semibold text-[#B58428]">
                0{idx + 1}. {chef.role}
              </p>
              <h3 className="font-display text-xl font-bold text-[#0F281E]">
                {chef.name}
              </h3>
              <p className="text-sm text-[#4A5A52] leading-relaxed">{chef.bio}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Our Special Dishes */}
      <section className="bg-[#F4EFE6] border-y border-[#E4DDD0] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#B58428] mb-1">
                House Icons
              </p>
              <h2 className="font-display text-3xl font-bold text-[#0F281E]">
                Our Special Dishes
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('menu')}
              className="text-sm font-semibold text-[#0F281E] hover:text-[#B58428] inline-flex items-center gap-1.5"
            >
              <span>Order Now</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {signatureHighlights.map((dish) => (
              <article
                key={dish.title}
                className="bg-white rounded-xl border border-[#E4DDD0] overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#14281E]">
                  <DishImage
                    src={dish.image}
                    alt={dish.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 space-y-2">
                  <p className="text-xs font-medium text-[#B58428]">{dish.subtitle}</p>
                  <h3 className="font-display text-lg font-bold text-[#0F281E]">
                    {dish.title}
                  </h3>
                  <p className="text-sm text-[#4A5A52] leading-relaxed">
                    {dish.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose FoodieHub */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-semibold text-[#B58428]">Our Promise</p>
          <h2 className="font-display text-3xl font-bold text-[#0F281E]">
            Why Choose FoodieHub
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="bg-white rounded-xl border border-[#E4DDD0] p-6 space-y-3"
              >
                <Icon className="w-6 h-6 text-[#C6973F]" />
                <h3 className="font-display text-lg font-bold text-[#0F281E]">
                  {pillar.title}
                </h3>
                <p className="text-sm text-[#4A5A52] leading-relaxed">
                  {pillar.text}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
