import Image from "next/image";
import { HeaderAccount } from "./comments/HeaderAccount";
import { BellIcon, CartIcon, ChevronDown, SearchIcon } from "./icons";

const topLeftLinks = ["Daily Deals", "Brand Outlet", "Gift Cards", "Help & Contact"];
const topRightLinks = ["Sell", "Watchlist", "My eBay"];

const categories = [
  "Saved",
  "Electronics",
  "Motors",
  "Fashion",
  "Collectibles and Art",
  "Sports",
  "Health & Beauty",
  "Industrial equipment",
  "Home & Garden",
  "Deals",
  "Sell",
];

export function SiteHeader() {
  return (
    <header className="border-b border-ebay-line bg-white">
      {/* Utility bar */}
      <div className="mx-auto flex max-w-[1300px] items-center justify-between px-4 py-1.5 text-[12px] leading-5">
        <div className="flex items-center gap-1">
          <HeaderAccount />
          <span className="mx-2 hidden text-ebay-line sm:inline">|</span>
          {topLeftLinks.map((label) => (
            <a key={label} className="hidden px-1.5 hover:underline md:inline" href="#">
              {label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <a className="hidden items-center gap-1 hover:underline lg:flex" href="#">
            Ship to
            <ChevronDown className="h-3 w-3" />
          </a>
          {topRightLinks.map((label) => (
            <a key={label} className="hidden items-center gap-1 hover:underline sm:flex" href="#">
              {label}
              {label !== "Sell" && <ChevronDown className="h-3 w-3" />}
            </a>
          ))}
          <a href="#" aria-label="Notifications">
            <BellIcon className="h-[18px] w-[18px]" />
          </a>
          <a href="#" aria-label="Your shopping cart" className="relative">
            <CartIcon className="h-[20px] w-[20px]" />
            <span className="absolute -right-1.5 -top-1 rounded-full bg-ebay-red px-1 text-[9px] font-bold leading-[14px] text-white">
              2
            </span>
          </a>
        </div>
      </div>

      {/* Logo + search */}
      <div className="mx-auto flex max-w-[1300px] items-center gap-4 px-4 pb-3 pt-1">
        <a href="#" aria-label="eBay Home" className="shrink-0">
          <Image src="/ebay-logo.gif" alt="eBay" width={110} height={45} className="h-[38px] w-auto" unoptimized priority />
        </a>

        <button className="hidden shrink-0 items-center gap-1 whitespace-nowrap text-[13px] hover:underline lg:flex">
          Shop by category
          <ChevronDown className="h-3.5 w-3.5" />
        </button>

        <div className="flex min-w-0 flex-1 items-center gap-2">
          <div className="flex min-w-0 flex-1 items-center rounded-full border-2 border-ebay-ink bg-white pl-3 pr-1">
            <SearchIcon className="mr-2 h-[18px] w-[18px] shrink-0" />
            <input
              className="h-9 min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:text-ebay-muted"
              placeholder="Search for anything"
              defaultValue=""
            />
            <span className="mx-2 hidden h-5 w-px bg-ebay-line sm:block" />
            <button className="hidden shrink-0 items-center gap-1 pr-2 text-[13px] text-ebay-muted sm:flex">
              All Categories
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
          </div>
          <button className="h-10 shrink-0 rounded-full bg-ebay-blue px-8 text-[15px] font-medium text-white hover:bg-ebay-blue-dark">
            Search
          </button>
          <a className="hidden shrink-0 text-[12px] hover:underline xl:inline" href="#">
            Advanced
          </a>
        </div>
      </div>

      {/* Category nav */}
      <nav className="border-t border-ebay-line">
        <ul className="no-scrollbar mx-auto flex max-w-[1300px] gap-5 overflow-x-auto whitespace-nowrap px-4 py-2 text-[13px]">
          {categories.map((label) => (
            <li key={label}>
              <a className="hover:underline" href="#">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
