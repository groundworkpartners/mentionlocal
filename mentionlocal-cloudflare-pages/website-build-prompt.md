# Optimized Build Prompt — Mention Local

Create a responsive, production-ready static HTML landing page for **Mention Local**, a service that helps independent U.S. businesses understand and improve how they appear when customers ask AI and search tools for local recommendations.

The page must feel credible, calm, evidence-led, and human—not like an aggressive marketing funnel or an AI startup template. Use a restrained navy, warm-white, and muted-gold palette; strong typography; generous spacing; subtle borders; and minimal motion. Do not use fake testimonials, invented client counts, unverified statistics, fake logos, guaranteed-ranking language, or generic stock photography.

Primary audience: owners and managers of independent dental practices, law firms, real-estate businesses, restaurants, boutique hotels, and home-service companies in the United States. They are commercially minded but may not understand technical AI terminology. Write at a plain-English reading level. Explain the outcome before the mechanism.

Primary conversion: request a free, no-pressure AI visibility check. The form should collect name, work email, website, business type, and an optional note. Include a honeypot, visible labels, inline validation, loading/success/error states, and a clear consent statement. Store submissions through a Cloudflare Pages Function backed by D1; do not expose credentials in client code. Provide a visible email fallback.

Required sections: sticky navigation, trust-first hero, what the free check covers, why this matters, three-step process, honest trust commitments, FAQ, conversion form, and professional footer with privacy link. Include clear boundaries: no ranking guarantees, no changes without approval, no technical knowledge required, and source-backed findings.

Technical requirements: semantic HTML5, WCAG-conscious contrast and focus states, keyboard navigation, skip link, minimum 44px touch targets, mobile-first responsive CSS, no horizontal overflow, reduced-motion support, lightweight vanilla JavaScript, no framework, no build step, and compatibility with GitHub-connected Cloudflare Pages hosting.

Deliver `index.html`, `styles.css`, `script.js`, `privacy.html`, `functions/api/leads.js`, `schema.sql`, and deployment instructions.
