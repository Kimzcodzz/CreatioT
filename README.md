# Unified Intake Service (MongoDB + Dashboard + Auth, Fixed)

✅ MongoDB persistence  
✅ Auto-generated intake endpoints  
✅ Next.js dashboard  
✅ Password-based authentication  
✅ Uses `@vendia/serverless-express` (works on Vercel)  

## Environment Variables
```
MONGODB_URI=your-atlas-uri
MONGODB_DB=intake_service
ADMIN_USER=admin
ADMIN_PASS=supersecret
SESSION_SECRET=change_this_in_production
```

## Local Development
```bash
npm install
npm run dev
```
Visit http://localhost:3000 → redirected to /login

## Deploy to Vercel
- Push to GitHub → Import in Vercel
- Add environment variables above
- Deploy 🚀

Generated 2025-08-17T21:17:52.734701Z
