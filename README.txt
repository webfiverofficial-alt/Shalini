SETUP
1. New Google Sheet > Extensions > Apps Script. Paste apps-script/Code.gs. Save.
2. Deploy > New deployment > Web app. Execute as: Me. Access: Anyone.
   Allow permissions, then copy the web app URL.
3. In js/config.js set upiId, scriptUrl and calendarUrl.
4. GitHub > New repository (Public) > Add file > Upload files.
   Drag in index.html and the css, js, images and apps-script folders. Commit.
5. Settings > Pages > Deploy from a branch > main, /(root) > Save.
6. Domain: Settings > Pages > Custom domain > www.onestopcareersolutions.in
   At the domain provider add CNAME: www -> YOURUSERNAME.github.io
   Then tick Enforce HTTPS.
7. Test: send an enquiry, pay once through the QR, submit the UTR.
   Check the amount in the bank, then type Paid in the Status column.
