-- Run once in your PostgreSQL database (stockpulse) after registering your account in the app.
UPDATE users SET role = 'ADMIN' WHERE email = 'your-email@example.com';
