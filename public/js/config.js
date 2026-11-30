// Change the app name here. Everything else (page title, logo, export file names) follows.
const APP_NAME = 'Ippo';
const APP_SLUG = APP_NAME.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'app';

// Browser storage names. Keep these fixed so renaming the app never wipes learners' saved data.
const STORE_KEY = 'app-data';
const DB_NAME = 'app-db';
