import Image from "next/image";
import type { Product } from "@/data/products";
import { similarItems } from "@/data/products";
import { CommentsSection } from "./comments/CommentsSection";
import { Gallery } from "./Gallery";
import { ChevronDown, ReturnIcon, ShieldIcon, Star, TruckIcon } from "./icons";

const usd = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD" }).replace("$", "$");

function Breadcrumbs({ items }: { items: string[] }) {
  return (
    <nav aria-label="Breadcrumb" className="border-b border-ebay-line">
      <ol className="mx-auto flex max-w-[1300px] flex-wrap items-center gap-1 px-4 py-2 text-[12px] text-ebay-muted">
        {items.map((item, i) => (
          <li key={item} className="flex items-center gap-1">
            {i > 0 && <span aria-hidden="true">›</span>}
            <a className="hover:text-ebay-ink hover:underline" href="#">
              {item}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

function Stars({ value, className = "h-4 w-4" }: { value: number; className?: string }) {
  return (
    <span className="flex items-center gap-0.5">
      {[0, 1, 2, 3, 4].map((i) => (
        <Star key={i} className={className} fill={Math.min(1, Math.max(0, value - i))} />
      ))}
    </span>
  );
}

function SellerStrip({ product }: { product: Product }) {
  const initials = product.seller.name.slice(0, 2).toUpperCase();
  return (
    <div className="flex items-start gap-3 rounded-lg border border-ebay-line p-3">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ebay-blue text-[15px] font-bold text-white">
        {initials}
      </div>
      <div className="min-w-0 flex-1 text-[13px]">
        <div className="flex flex-wrap items-center gap-x-2">
          <a className="font-bold hover:underline" href="#">
            {product.seller.name}
          </a>
          <span className="text-ebay-muted">
            ({product.seller.feedbackCount}) {product.seller.feedbackPct}
          </span>
          {product.seller.topRated && (
            <span className="rounded bg-[#f2f7ff] px-1.5 py-0.5 text-[11px] font-medium text-ebay-blue">
              Top Rated Plus
            </span>
          )}
        </div>
        <div className="mt-1 flex flex-wrap gap-x-3 text-ebay-blue">
          <a className="hover:underline" href="#">
            Seller&rsquo;s other items
          </a>
          <a className="hover:underline" href="#">
            Contact seller
          </a>
          <a className="hover:underline" href="#">
            Save seller
          </a>
        </div>
      </div>
    </div>
  );
}

function InfoRow({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-3 border-t border-ebay-line py-3 text-[13px] first:border-t-0">
      <span className="mt-0.5 shrink-0 text-ebay-muted">{icon}</span>
      <div className="min-w-0 flex-1">
        <span className="font-bold">{label}:</span>{" "}
        <span className="text-ebay-ink">{children}</span>
      </div>
    </div>
  );
}

function BuyBox({ product }: { product: Product }) {
  const savings = product.wasPrice ? product.wasPrice - product.price : 0;
  const savingsPct = product.wasPrice
    ? Math.round((savings / product.wasPrice) * 100)
    : 0;

  return (
    <div className="flex flex-col gap-4">
      <SellerStrip product={product} />

      <h1 className="text-[20px] font-medium leading-snug">{product.title}</h1>

      <div className="text-[13px]">
        <span className="font-bold">Condition:</span>{" "}
        <span>{product.condition}</span>
        <p className="mt-1 text-ebay-muted">
          {product.conditionNote}{" "}
          <a className="ebay-link" href="#about-this-item">
            Read full description
          </a>
        </p>
      </div>

      <div>
        <div className="flex flex-wrap items-baseline gap-2">
          <span className="text-[28px] font-bold leading-none">US {usd(product.price)}</span>
          {product.wasPrice && (
            <span className="text-[13px] text-ebay-muted line-through">
              US {usd(product.wasPrice)}
            </span>
          )}
        </div>
        {product.wasPrice && (
          <p className="mt-1 text-[13px] text-ebay-red">
            Save US {usd(savings)} ({savingsPct}% off)
          </p>
        )}
        <p className="mt-1 text-[12px] text-ebay-muted">
          No Interest if paid in full in 6 mo on $99+ with PayPal Credit*
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 text-[13px]">
        <span className="font-bold">Quantity:</span>
        <span className="inline-flex h-8 items-center gap-2 rounded border border-ebay-ink px-2">
          1
          <ChevronDown className="h-3.5 w-3.5" />
        </span>
        <span className="text-ebay-muted">
          {product.quantityAvailable} available
          {product.sold > 0 && (
            <>
              {" / "}
              <a className="ebay-link" href="#">
                {product.sold.toLocaleString("en-US")} sold
              </a>
            </>
          )}
        </span>
      </div>

      {product.urgency && (
        <p className="text-[13px] font-medium text-ebay-red">{product.urgency}</p>
      )}

      <div className="flex flex-col gap-2">
        <button className="h-11 w-full rounded-full bg-ebay-blue text-[16px] font-medium text-white hover:bg-ebay-blue-dark">
          Buy It Now
        </button>
        <button className="h-11 w-full rounded-full border border-ebay-blue bg-white text-[16px] font-medium text-ebay-blue hover:bg-[#f2f7ff]">
          Add to cart
        </button>
        <button className="h-11 w-full rounded-full border border-ebay-ink bg-white text-[16px] font-medium hover:bg-[#f7f7f7]">
          Add to Watchlist
        </button>
      </div>

      <p className="flex items-center gap-2 text-[13px]">
        <ReturnIcon className="h-5 w-5 text-ebay-green" />
        <span>
          <span className="font-bold">Breathe easy.</span> {product.shipping.returns}
        </span>
      </p>

      <div className="rounded-lg border border-ebay-line px-3">
        <InfoRow icon={<TruckIcon className="h-5 w-5" />} label="Shipping">
          {product.shipping.cost === "Free" ? (
            <span className="font-bold text-ebay-green">Free</span>
          ) : (
            product.shipping.cost
          )}{" "}
          — {product.shipping.service}.{" "}
          <span className="text-ebay-muted">Located in {product.shipping.from}.</span>{" "}
          <a className="ebay-link" href="#">
            See details
          </a>
        </InfoRow>

        <InfoRow icon={<TruckIcon className="h-5 w-5" />} label="Delivery">
          Estimated between{" "}
          <span className="font-bold">{product.shipping.deliveryEarliest}</span> and{" "}
          <span className="font-bold">{product.shipping.deliveryLatest}</span>.{" "}
          <span className="text-ebay-muted">
            Delivery time is estimated using our proprietary method which is based on the
            buyer&rsquo;s proximity to the item location and other factors.
          </span>
        </InfoRow>

        <InfoRow icon={<ReturnIcon className="h-5 w-5" />} label="Returns">
          {product.shipping.returns}{" "}
          <a className="ebay-link" href="#">
            See details
          </a>
        </InfoRow>

        <InfoRow icon={<ShieldIcon className="h-5 w-5" />} label="Payments">
          <span className="text-ebay-muted">
            PayPal, Visa, Mastercard, American Express, Discover, Apple Pay, Google Pay.
          </span>{" "}
          <a className="ebay-link" href="#">
            See terms and apply now
          </a>
        </InfoRow>
      </div>

      <div className="flex items-start gap-3 rounded-lg border border-ebay-line p-3 text-[13px]">
        <ShieldIcon className="mt-0.5 h-6 w-6 shrink-0 text-ebay-blue" />
        <p>
          <span className="font-bold">Shop with confidence</span>
          <br />
          <span className="font-bold">eBay Money Back Guarantee.</span>{" "}
          <span className="text-ebay-muted">
            Get the item you ordered or your money back.
          </span>{" "}
          <a className="ebay-link" href="#">
            Learn more
          </a>
        </p>
      </div>
    </div>
  );
}

function AboutThisItem({ product }: { product: Product }) {
  return (
    <section id="about-this-item" className="mt-10 scroll-mt-4">
      <div className="mb-4 flex gap-6 border-b border-ebay-line text-[15px]">
        <span className="-mb-px border-b-[3px] border-ebay-ink pb-2 font-bold">
          About this item
        </span>
        <a className="pb-2 text-ebay-muted hover:text-ebay-ink" href="#">
          Shipping, returns, and payments
        </a>
      </div>

      <h2 className="mb-3 text-[18px] font-bold">Item specifics</h2>
      <dl className="grid grid-cols-1 gap-x-10 border-b border-ebay-line pb-4 text-[13px] md:grid-cols-2">
        {product.specifics.map((spec) => (
          <div
            key={spec.label}
            className="flex gap-4 border-t border-ebay-line py-2.5 first:border-t-0 md:first:border-t md:[&:nth-child(2)]:border-t-0"
          >
            <dt className="w-[42%] shrink-0 font-bold">{spec.label}</dt>
            <dd className="flex-1 text-ebay-muted">{spec.value}</dd>
          </div>
        ))}
      </dl>

      <h2 className="mb-3 mt-8 text-[18px] font-bold">About this item</h2>
      <ul className="mb-6 list-disc space-y-1.5 pl-5 text-[13px]">
        {product.highlights.map((h) => (
          <li key={h}>{h}</li>
        ))}
      </ul>

      <h2 className="mb-3 text-[18px] font-bold">Item description from the seller</h2>
      <div className="space-y-3 rounded-lg border border-ebay-line p-5 text-[14px] leading-relaxed">
        {product.description.map((p) => (
          <p key={p.slice(0, 24)}>{p}</p>
        ))}
        <p className="pt-2 text-[12px] text-ebay-muted">
          Item number: {product.itemNumber} · Listed by {product.seller.name}, an eBay member
          since {product.seller.joined} with {product.seller.itemsSold} items sold.
        </p>
      </div>
    </section>
  );
}

function Reviews({ product }: { product: Product }) {
  const total = product.rating.breakdown.reduce((a, b) => a + b, 0);
  return (
    <section className="mt-10">
      <h2 className="mb-4 text-[18px] font-bold">Ratings and Reviews</h2>
      <div className="grid gap-8 md:grid-cols-[220px_1fr]">
        <div>
          <div className="flex items-baseline gap-2">
            <span className="text-[36px] font-bold leading-none">
              {product.rating.average.toFixed(1)}
            </span>
            <span className="text-[13px] text-ebay-muted">out of 5</span>
          </div>
          <Stars value={product.rating.average} className="mt-2 h-5 w-5" />
          <p className="mt-2 text-[13px] text-ebay-muted">
            {product.rating.count.toLocaleString("en-US")} product ratings
          </p>
        </div>

        <div className="space-y-1.5">
          {product.rating.breakdown.map((count, i) => {
            const stars = 5 - i;
            const pct = total ? Math.round((count / total) * 100) : 0;
            return (
              <div key={stars} className="flex items-center gap-3 text-[13px]">
                <span className="w-14 shrink-0 text-ebay-blue">{stars} stars</span>
                <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#eeeeee]">
                  <span
                    className="block h-full rounded-full bg-ebay-blue"
                    style={{ width: `${pct}%` }}
                  />
                </span>
                <span className="w-12 shrink-0 text-right text-ebay-muted">{count}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function SimilarItems() {
  return (
    <section className="mt-10">
      <h2 className="mb-4 text-[18px] font-bold">Similar items</h2>
      <div className="no-scrollbar flex gap-4 overflow-x-auto pb-2">
        {similarItems.map((item) => (
          <a
            key={item.title}
            href="#"
            className="group w-[190px] shrink-0"
          >
            <div className="relative aspect-square w-full overflow-hidden rounded-lg border border-ebay-line bg-white">
              <Image
                src={item.image}
                alt=""
                fill
                sizes="190px"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
            <p className="mt-2 line-clamp-2 text-[13px] group-hover:underline">{item.title}</p>
            <p className="mt-1 text-[14px] font-bold">{item.price}</p>
            <p className="text-[12px] text-ebay-muted">Free shipping</p>
          </a>
        ))}
      </div>
    </section>
  );
}

export function ItemPage({ product }: { product: Product }) {
  return (
    <>
      <Breadcrumbs items={product.breadcrumbs} />

      <div className="mx-auto max-w-[1300px] px-4 py-6">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,760px)_minmax(0,1fr)]">
          <div className="min-w-0">
            <Gallery key={product.id} images={product.images} title={product.title} />
            {/* Each listing has its own feed: product:<item number> */}
            <CommentsSection
              key={product.itemNumber}
              productId={product.itemNumber}
              productTitle={product.title}
            />
          </div>
          <BuyBox product={product} />
        </div>

        <AboutThisItem product={product} />
        <Reviews product={product} />
        <SimilarItems />
      </div>
    </>
  );
}
