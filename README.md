# Andrew Greenhill's Portfolio

This repo shows a summary of my projects, and other details including a Contact form, Skills list, "About" page, and social media links.

See it live at https://andrewgreenhill.github.io/ag-portfolio and https://andrewgreenhill.dev/

**Some technical notes re the repo set up:**

**Installation**

- npm install

**_Environmental variables_**

- Set VITE_SEND_EMAIL_ENDPOINT to the address of the Formspree form that receives the messages, e.g. https://formspree.io/f/abcdwxyz (see https://formspree.io/forms). Messages are emailed, and are also listed in Formspree's dashboard.
- Set VITE_RECAPTCHA_SITE_KEY to contain a Google ReCAPTCHA key.
- For local dev: set the environmental variables in ".env.local".
- For prod: When deploying to prod (eg Netlify, Vercel, or GitHub Pages), set the environment variable in the dashboard, e.g. in Netlify: 1. Go to your site's settings. 2. Find Environment Variables. 3. Add the variables shown in .env.local and set suitable values. For Vercel, that's under Project Settings > Environment Variables.

**_I run the repo using_**  
npm run dev
=> http://localhost:5173/  
(or "npm run dev -- --host" to tell Vite to bind to your local IP address, making it accessible from other devices.)

**_I run tests using_**  
npm test

**_I deploy to GitHub pages using_**  
npm run deploy
