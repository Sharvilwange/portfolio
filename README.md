# DevOps Portfolio (Next.js + Tailwind + Framer Motion)

## Run
    npm install
    cp .env.example .env.local   # fill EmailJS keys and site URL
    npm run dev

## Customize
Edit `data/portfolio.js` (name, skills, projects, hosted sites, links).

## EmailJS
Create a service + template at emailjs.com. Template variables: `from_name`, `reply_to`, `subject`, `message`.

## Deploy
Push to GitHub, import in Vercel, add the env vars. Analytics and Speed Insights: enable both in the Vercel project dashboard.
