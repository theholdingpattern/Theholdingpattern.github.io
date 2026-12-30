THE HOLDING PATTERN — GITHUB PAGES WEBSITE

FILES
- index.html: the website content and page structure
- styles.css: all visual styling and responsive layout
- script.js: mobile navigation and small interactions

PUBLISH WITH GITHUB PAGES
1. Sign in at https://github.com
2. Create a PUBLIC repository named exactly:
   YOUR-GITHUB-USERNAME.github.io
3. In the repository, choose Add file > Upload files.
4. Upload index.html, styles.css, and script.js (not this README is optional).
5. Commit the files to the main branch.
6. Go to Settings > Pages.
7. Under Build and deployment, choose "Deploy from a branch".
8. Choose branch "main" and folder "/ (root)", then Save.
9. Wait a few minutes and visit:
   https://YOUR-GITHUB-USERNAME.github.io

IMPORTANT EDITS BEFORE YOU SHARE THE SITE
- In index.html, replace the Instagram, YouTube, and TikTok placeholder links (#) with your real profile URLs.
- Replace hello@theholdingpattern.com if you want a different contact email. Only use this address after you have set it up.
- Add your real lesson-plan download links when the files are ready. The three current lesson rows are topic placeholders, not downloadable resources.
- Update the page title and description if you change the brand name.

CONNECT THE PORKBUN DOMAIN
1. In GitHub repository Settings > Pages, enter the custom domain:
   theholdingpattern.com
2. Save. GitHub may create a CNAME file in your repository. Keep it.
3. In Porkbun DNS, add these A records for host @:
   185.199.108.153
   185.199.109.153
   185.199.110.153
   185.199.111.153
4. Add a CNAME record:
   Host: www
   Answer: YOUR-GITHUB-USERNAME.github.io
5. Remove conflicting old A, AAAA, or CNAME records for @ and www if they point elsewhere.
6. Wait for DNS propagation, then enable Enforce HTTPS in GitHub Pages settings.

NOTES
- GitHub Pages is static hosting. It does not run server-side code or provide a database.
- Do not upload large video files to the repository. Embed videos from YouTube or another video host instead.
- The site is a starter portfolio template. Verify all contact details, links, and aviation content before publishing.
