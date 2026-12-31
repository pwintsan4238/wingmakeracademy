/* =========================================================
   WingMaker Cambodia — CMS CONNECTION
   ---------------------------------------------------------
   Paste the two values from the Supabase project here
   (Supabase dashboard → "Connect" button at the top of the
   project, or Settings → API Keys). Steps: CMS-SETUP.md

     url  the Project URL, e.g. https://abcdefgh.supabase.co
     key  the "publishable" key — it starts with sb_publishable_
          This key is meant to be public.

   NEVER paste a "secret" key (sb_secret_…) or the
   "service_role" key here.

   While both are empty the website shows its built-in content
   and /admin runs in demo mode (changes stay in one browser).
   ========================================================= */
window.CMS_CONFIG = {
  url: '',
  key: '',

  // The editor at /admin saving into the Google Sheet (SHEET-SETUP.md). Both values are public.
  sheetApi: 'https://script.google.com/macros/s/AKfycbwiHjR_k0d_BKKZq6KxleWPoFw4-RFaYFwgRw_MPXu8gS--fMUKjUdviTWmVdTGSgzDeQ/exec', // the Apps Script web app address, ends /exec
  googleClientId: '168729551486-u0pjiq4p6t6a8dorhuc17vpbnidbjv8f.apps.googleusercontent.com', // the Google sign-in client ID, ends .apps.googleusercontent.com

  // Used by the publish step (scripts/build.mjs, see CMS-SETUP.md). Leave as they are.
  siteUrl: 'https://wingmaker-kh.com',              // the real website address
  productionRepo: 'pwintsan4238/wingmakeracademy',  // the GitHub repository that publishes it;
                                                    // copies published from any other repository tell search engines not to list them
};
