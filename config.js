const LOCALE = ['localhost', '127.0.0.1'].includes(location.hostname);
export const API = LOCALE ? '' : 'https://fghbhdmcnhskrmduroes.supabase.co';
export const KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZnaGJoZG1jbmhza3JtZHVyb2VzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ4MTA5NDMsImV4cCI6MjExMDM4Njk0M30.KiRRueB-6jiXGhO2CiOcDbXpToYE4cZFgmKZw4auip0'; // chiave pubblica
export const GIRO = LOCALE ? 300 : 2000; // ogni quanto i due telefoni si aggiornano, in millisecondi
