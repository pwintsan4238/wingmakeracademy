-- =====================================================================
-- WingMaker Cambodia — the first blog post (Emirates open day in Phnom Penh)
-- ---------------------------------------------------------------------
-- Run ONCE, after setup.sql: SQL Editor → New query → paste → Run.
-- The post arrives as a DRAFT: open the editor (/admin → Blog), read it, then press Publish.
-- If a post with this address already exists, nothing changes.
-- (Written by scripts/first-post-sql.mjs from supabase/first-post.json; edit that file instead.)
-- =====================================================================
insert into public.blog_posts (slug, status, published_at, doc)
values (
  'emirates-cabin-crew-open-day-phnom-penh',
  'draft',
  '2026-12-14T09:00:00+07:00',
  $post${
  "category": "news",
  "author": "",
  "cover": "assets/blog/emirates-open-day.jpg",
  "coverAlt": {
    "en": "A flight attendant in a teal uniform standing on aircraft boarding stairs",
    "km": ""
  },
  "title": {
    "en": "Emirates cabin crew open days: how to get invited from Cambodia",
    "km": ""
  },
  "summary": {
    "en": "No Phnom Penh open day is listed as of 31 December 2026. Here is how to get invited to the next one, who can apply, what to bring and how the day runs.",
    "km": ""
  },
  "body": {
    "en": "> Checked on 31 December 2026 against [Emirates Group Careers](https://www.emiratesgroupcareers.com/cabin-crew/). Emirates changes its event list often, so check the official page before you go.\n\nAs of 31 December 2026, Emirates lists no open day in Phnom Penh. The 22 December date has passed. You can still apply online now: Emirates says it lets applicants know when it visits a city nearby.\n\n## What is listed now\n\nThe only event on the careers page is an online information session for Europe on 2 February. It is an information session, not an assessment day, and Emirates does not currently offer online assessment days.\n\n## How to get an invitation\n\n1. Check that you meet every requirement in the next section.\n2. Open the official [Emirates Group Careers cabin crew page](https://www.emiratesgroupcareers.com/cabin-crew/) and press Apply.\n3. Complete the online application with an up-to-date CV in English. Put your hospitality or customer service experience where it is easy to find.\n4. Watch your email, and check the events list regularly.\n\nIf you can't attend an open day in Cambodia, Emirates says you are welcome to attend one listed in another country. If you have an invitation but can't make the date, reply to the email and ask for another day.\n\n## Who can apply\n\nEmirates lists these requirements for cabin crew:\n\n- At least 21 years old\n- At least 160 cm tall, and able to reach 212 cm\n- High school education (Grade 12) as a minimum\n- At least one year of hospitality or customer service experience\n- Fluent written and spoken English; other languages are an advantage\n- A team player\n- Able to meet the requirements for a UAE employment visa\n- No tattoos that show while wearing the uniform\n\n## What to bring on the day\n\n- **A valid ID** to enter. If you don't have a passport yet, bring a photo ID such as a national ID card or driving licence. Emirates asks for a passport if you are selected.\n- **Digital copies on your phone** of your CV in English, your education certificate and your passport as a PDF, if you have one.\n\n## How the day runs\n\nEmirates describes three stages:\n\n1. **Introduction:** the role, life as cabin crew and life in Dubai.\n2. **Assessment:** group activities and an online test at the venue.\n3. **Final interview:** getting to know you, and why you want to join the cabin crew team.\n\n## What Emirates says it offers\n\nFor new cabin crew (Grade II, Economy class), Emirates publishes these approximate figures:\n\n- A basic salary of about AED 4,980 a month\n- Flying pay of about AED 69.6 an hour, based on 80 to 100 flying hours a month\n- An average total of about AED 11,244 (about USD 3,061) a month\n- Free furnished shared accommodation, including utilities, and company transport to work\n- 30 days of leave a year, one free ticket home a year, and staff travel discounts\n- Medical and dental care\n\nTraining lasts seven and a half weeks in Dubai.\n\n## Watch out for fake job offers\n\nEmirates says any job offer that asks you for money is fraudulent. It never asks for payment, travel or visa fees, or bank details, and it publishes job offers only on its [official careers website](https://www.emiratesgroupcareers.com/recruitment-fraud/). Messages on WhatsApp, social media or personal email that claim to come from Emirates are likely to be fraud.\n\nApply only through the official website. WingMaker is a training school, not an Emirates recruiter.",
    "km": ""
  },
  "faq": [
    {
      "q": {
        "en": "Is there an Emirates open day in Phnom Penh now?",
        "km": ""
      },
      "a": {
        "en": "None was listed on 31 December 2026. Apply online and check the official events list for new dates.",
        "km": ""
      }
    },
    {
      "q": {
        "en": "Can I attend an assessment day online?",
        "km": ""
      },
      "a": {
        "en": "No. Emirates says it is not offering online assessment days at the moment.",
        "km": ""
      }
    },
    {
      "q": {
        "en": "Do I need a passport to attend?",
        "km": ""
      },
      "a": {
        "en": "No. If you don't have a passport yet, bring a photo ID such as a national ID card or driving licence. Emirates asks for a passport if you are selected.",
        "km": ""
      }
    },
    {
      "q": {
        "en": "Does Emirates charge a fee to apply?",
        "km": ""
      },
      "a": {
        "en": "No. Emirates says it never asks applicants for money, and that any job offer asking for payment is fraudulent.",
        "km": ""
      }
    }
  ]
}$post$::jsonb
)
on conflict (slug) do nothing;
