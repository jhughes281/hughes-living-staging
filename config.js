/* Hughes Living Staging — where the data comes from.

   supabase  the real thing. Same project as Hughes Living Auctions; the staging
             tables are added by supabase/0001_staging.sql. Staff sign in with
             their auction office account.
   demo      sample houses and furniture kept in this browser only. Nothing is
             shared and a buyer's phone cannot see it. Used automatically on
             localhost so the pages can be tried without touching real data.

   Add ?backend=supabase or ?backend=demo to any page to switch; the choice is
   remembered in this browser. */

(function () {
  var pick = new URLSearchParams(location.search).get('backend');
  try {
    if (pick === 'demo' || pick === 'supabase') localStorage.setItem('hls-backend', pick);
    pick = localStorage.getItem('hls-backend');
  } catch (e) { /* private window: fall through to the default */ }
  var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);

  window.HLS_CONFIG = {
    backend: pick || (local ? 'demo' : 'supabase'),

    supabaseUrl: 'https://otkkmcxgufrspwipdfgk.supabase.co',
    // Publishable key. Public by design; the staging tables are closed to it
    // and only the functions in 0001_staging.sql answer. The SECRET key must
    // never appear here.
    supabaseAnonKey: 'sb_publishable_JhOEnBchDxRL-KgYiEG2fw_Z9bHBiT-',

    // What the QR codes point at. Printed cards are permanent, so change this
    // BEFORE printing if the site will live on another domain.
    // Canonical tags, robots.txt and sitemap.xml use this same address; change
    // all of them together when the custom domain is attached.
    publicBase: 'https://jhughes281.github.io/hughes-living-staging/',

    storeUrl: 'https://hugheslivingco.com/',
    auctionUrl: 'https://hugheslivingauctions.com/',

    // Shown on the front page, the footer and the buyer page.
    contactPhone: '(832) 724-2007',
    contactEmail: 'Jay.hughes@hugheslivingco.com',

    // The staging agreement (terms.html). Every customer account accepts it at
    // sign-up; the database records who, which version and when. CHANGE THE
    // VERSION whenever the wording changes: every account is then asked to
    // accept again before it can continue. `draft: true` shows a notice on the
    // agreement that an attorney has not reviewed it yet; set it to false (and
    // give the version a new date) once one has.
    terms: {
      version: '2026-12-25',
      draft: false
    },

    // Email to the office when something comes in: a buyer's order or question,
    // a service request, a new customer account. Sent from the visitor's own
    // browser through Web3Forms, to whichever inbox the key is registered to
    // (this is the Hughes Strategic Group key, so jayhughes@hughesstrategic.net).
    // The key is public by design. The email is a nudge, not the record: it
    // carries no buyer name, phone or email, only what arrived and a link to
    // the office. Empty key = no alerts. Never sent in sample mode.
    alerts: {
      web3formsKey: '22f622d7-8ba9-4616-96f8-4b546285cc65'
    },

    // Sales credit. When a piece sells out of a house a customer account is
    // staging (homeowner, designer or realtor), this percent of the sale price
    // comes off that house's staging fee. It is a credit on Hughes Living's own
    // invoice, never a payout, and it cannot take a fee below $0. Hughes
    // Living's own houses earn none. Worked out on the page from the sold rows.
    saleCreditPct: 10,

    // Services a signed-in customer can ask for, for one of their houses.
    // Carpet prices are a copy of Richard's own price book
    // (richards-carpet-cleaning/supabase/functions/_shared/pricing.js) and of
    // stg_carpet_estimate() in supabase/0003_services.sql. A test compares all
    // three, so change them together.
    services: {
      carpet: {
        name: "Richard's Carpet Cleaning & Upholstery",
        url: 'https://jhughes281.github.io/richards-carpet-cleaning/',
        maxRooms: 8,
        firstRoomCents: 7900,
        extraRoomCents: 2000,
        addons: [
          { key: 'addon_hall', label: 'Hallway', cents: 2500 },
          { key: 'addon_stairs', label: 'Stairs', cents: 4500 },
          { key: 'addon_pet', label: 'Pet treatment', cents: 4900 },
          { key: 'addon_scotchgard', label: 'Scotchgard', cents: 3900 },
          { key: 'addon_sofa', label: 'Sofa or loveseat', cents: 7900 }
        ]
      },

      // Hughes Move & Tote Co. A copy of the RATES object on its own site
      // (hughes-move-tote/index.html) and of stg_move_estimate() in
      // supabase/0004_move_tote.sql; the same test compares all three. The
      // mobile app repo is NOT a source: its prices were made up by a generator.
      move: {
        name: 'Hughes Move & Tote Co.',
        url: 'https://jhughes281.github.io/hughes-move-tote/',
        toteTiers: [                       // rental only, per tote per week; first match wins
          { min: 40, cents: 225 },
          { min: 20, cents: 275 },
          { min: 0, cents: 350 }
        ],
        toteWithMoveCents: 150,            // per tote per week when booked with the crew
        toteMinimumCents: 9900,            // floor on a rental-only order
        truckHourlyCents: { '16ft': 10900, '26ft': 12900 },   // includes 2 movers
        extraMoverCents: 4500,             // per mover beyond 2, per hour
        tripFeeCents: 9500,
        minHours: 2,
        maxHours: 12, maxMovers: 4, maxTotes: 200, maxWeeks: 12   // limits of this form, not of the business
      }
    }
  };
})();
