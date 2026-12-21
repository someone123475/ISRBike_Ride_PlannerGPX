# ISRBike Ride PlannerGPX - הוראות העלאה ואבטחה

קבצים בפרויקט:
1. `index.html` - דף האתר הראשי
2. `style.css` - העיצוב
3. `app.js` - הלוגיקה, המפה, תכנון זמנים (בסגנון Waze) והחיבור המאובטח ל-Firebase Authentication

## שלב 1: הגדרת Firebase (חינם ומאובטח - ללא סיסמה בקוד!)
1. היכנס אל https://console.firebase.google.com/ וצור פרויקט חדש (תוכנית Spark החינמית).
2. בתפריט הצד היכנס אל **Build > Authentication > Sign-in method**.
3. הפעל את האפשרות **Email/Password** ושמור.
4. עבור ללשונית **Users** ולחץ **Add user** -> הוסף את המייל שלך (`noff.orb@gmail.com`) ואת הסיסמה שתרצה. (כך הסיסמה נשמרת מוצפנת ב-Firebase ואינה כתובה בשום קובץ!)
5. לחץ על גלגל השיניים שלצד Project Overview -> **Project settings** -> למטה תחת **Your apps** לחץ על אייקון ה-Web (`</>`), רשום אפליקציה והעתק את אובייקט `firebaseConfig`.
6. פתח את הקובץ `app.js` והחלף את האובייקט `firebaseConfig` בערכים שהעתקת.

## שלב 2: העלאה בחינם לאינטרנט עם GitHub Pages
1. צור חשבון בחינם ב-https://github.com/
2. צור מאגר (Repository) חדש, למשל בשם `isrbike-planner`, וסמן אותו כ-**Public**.
3. לחץ על **uploading an existing file** והעלה את שלושת הקבצים: `index.html`, `style.css`, `app.js`.
4. לחץ **Commit changes**.
5. עבור ל-**Settings** במאגר -> בתפריט הצד לחץ **Pages**.
6. תחת **Branch** בחר `main` (ותיקיית `/ (root)`), ולחץ **Save**.
7. המתן דקה-שתיים ורענן את הדף — תקבל קישור חינמי ומאובטח ב-HTTPS שכל אחד יכול להיכנס אליו!
