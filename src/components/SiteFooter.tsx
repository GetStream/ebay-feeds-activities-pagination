const footerColumns: { heading: string; links: string[] }[] = [
  {
    heading: "Buy",
    links: ["Registration", "eBay Money Back Guarantee", "Bidding & buying help", "Stores", "eBay for Charity"],
  },
  {
    heading: "Sell",
    links: ["Start selling", "Learn to sell", "Affiliates", "Seller Center", "eBay Sellers Hub"],
  },
  {
    heading: "About eBay",
    links: ["Company info", "News", "Investors", "Careers", "Government relations", "Policies"],
  },
  {
    heading: "Help & Contact",
    links: ["Seller Information Center", "Contact us", "eBay Returns", "eBay Money Back Guarantee"],
  },
  {
    heading: "Community",
    links: ["Announcements", "eBay Community", "eBay for Business Podcast", "eBay Giving Works"],
  },
];

const legal = [
  "Accessibility",
  "User Agreement",
  "Privacy",
  "Consumer Health Data",
  "Payments Terms of Use",
  "Cookies",
  "CA Privacy Notice",
  "Your Privacy Choices",
  "AdChoice",
];

export function SiteFooter() {
  return (
    <footer className="mt-10 border-t border-ebay-line bg-white">
      <div className="mx-auto grid max-w-[1300px] grid-cols-2 gap-8 px-4 py-10 text-[13px] sm:grid-cols-3 lg:grid-cols-5">
        {footerColumns.map((col) => (
          <div key={col.heading}>
            <h3 className="mb-3 font-bold">{col.heading}</h3>
            <ul className="space-y-2 text-ebay-muted">
              {col.links.map((link) => (
                <li key={link}>
                  <a className="hover:text-ebay-ink hover:underline" href="#">
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-ebay-line">
        <div className="mx-auto max-w-[1300px] px-4 py-6 text-[12px] text-ebay-muted">
          <ul className="mb-3 flex flex-wrap gap-x-4 gap-y-2">
            {legal.map((item) => (
              <li key={item}>
                <a className="hover:text-ebay-ink hover:underline" href="#">
                  {item}
                </a>
              </li>
            ))}
          </ul>
          <p>
            Copyright © 1995–2026 eBay Inc. All Rights Reserved. This page is a non-commercial
            front-end demo clone built for a product showcase — it is not affiliated with eBay Inc.
          </p>
        </div>
      </div>
    </footer>
  );
}
