This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.


##API ROUTES

Users:

- CREATE: POST [http://localhost:3000/api/users](http://localhost:3000/api/users)
- READ (all): GET [http://localhost:3000/api/users](http://localhost:3000/api/users)
- READ (single): GET [http://localhost:3000/api/users/[id](http://localhost:3000/api/users/[id)]
- UPDATE: PUT [http://localhost:3000/api/users/[id](http://localhost:3000/api/users/[id)]
- DELETE: DELETE [http://localhost:3000/api/users/[id](http://localhost:3000/api/users/[id)]



Loan Applications:

- CREATE: POST [http://localhost:3000/api/loan-applications](http://localhost:3000/api/loan-applications)
- READ (all): GET [http://localhost:3000/api/loan-applications](http://localhost:3000/api/loan-applications)
- READ (single): GET [http://localhost:3000/api/loan-applications/[id](http://localhost:3000/api/loan-applications/[id)]
- UPDATE: PUT [http://localhost:3000/api/loan-applications/[id](http://localhost:3000/api/loan-applications/[id)]
- DELETE: DELETE [http://localhost:3000/api/loan-applications/[id](http://localhost:3000/api/loan-applications/[id)]



Loan Disbursements:

- CREATE: POST [http://localhost:3000/api/loan-disbursements](http://localhost:3000/api/loan-disbursements)
- READ (all): GET [http://localhost:3000/api/loan-disbursements](http://localhost:3000/api/loan-disbursements)
- READ (single): GET [http://localhost:3000/api/loan-disbursements/[id](http://localhost:3000/api/loan-disbursements/[id)]
- UPDATE: PUT [http://localhost:3000/api/loan-disbursements/[id](http://localhost:3000/api/loan-disbursements/[id)]
- DELETE: DELETE [http://localhost:3000/api/loan-disbursements/[id](http://localhost:3000/api/loan-disbursements/[id)]

Issues:

- CREATE: POST [http://localhost:3000/api/issues](http://localhost:3000/api/issues)
- READ (all): GET [http://localhost:3000/api/issues](http://localhost:3000/api/issues)
- READ (single): GET [http://localhost:3000/api/issues/[id](http://localhost:3000/api/issues/[id)]
- UPDATE: PUT [http://localhost:3000/api/issues/[id](http://localhost:3000/api/issues/[id)]
- DELETE: DELETE [http://localhost:3000/api/issues/[id](http://localhost:3000/api/issues/[id)]



Loan Management:

- CREATE: POST [http://localhost:3000/api/loan-management](http://localhost:3000/api/loan-management)
- READ (all): GET [http://localhost:3000/api/loan-management](http://localhost:3000/api/loan-management)
- READ (single): GET [http://localhost:3000/api/loan-management/[id](http://localhost:3000/api/loan-management/[id)]
- UPDATE: PUT [http://localhost:3000/api/loan-management/[id](http://localhost:3000/api/loan-management/[id)]
- DELETE: DELETE [http://localhost:3000/api/loan-management/[id](http://localhost:3000/api/loan-management/[id)]



Credit Ratings:

- CREATE: POST [http://localhost:3000/api/credit-ratings](http://localhost:3000/api/credit-ratings)
- READ (all): GET [http://localhost:3000/api/credit-ratings](http://localhost:3000/api/credit-ratings)
- READ (single): GET [http://localhost:3000/api/credit-ratings/[id](http://localhost:3000/api/credit-ratings/[id)]
- UPDATE: PUT [http://localhost:3000/api/credit-ratings/[id](http://localhost:3000/api/credit-ratings/[id)]
- DELETE: DELETE [http://localhost:3000/api/credit-ratings/[id](http://localhost:3000/api/credit-ratings/[id)]



Loans:

- CREATE: POST [http://localhost:3000/api/loans](http://localhost:3000/api/loans)
- READ (all): GET [http://localhost:3000/api/loans](http://localhost:3000/api/loans)
- READ (single): GET [http://localhost:3000/api/loans/[id](http://localhost:3000/api/loans/[id)]
- UPDATE: PUT [http://localhost:3000/api/loans/[id](http://localhost:3000/api/loans/[id)]
- DELETE: DELETE [http://localhost:3000/api/loans/[id](http://localhost:3000/api/loans/[id)]



Loan Categories:

- CREATE: POST [http://localhost:3000/api/loan-categories](http://localhost:3000/api/loan-categories)
- READ (all): GET [http://localhost:3000/api/loan-categories](http://localhost:3000/api/loan-categories)
- READ (single): GET [http://localhost:3000/api/loan-categories/[id](http://localhost:3000/api/loan-categories/[id)]
- UPDATE: PUT [http://localhost:3000/api/loan-categories/[id](http://localhost:3000/api/loan-categories/[id)]
- DELETE: DELETE [http://localhost:3000/api/loan-categories/[id](http://localhost:3000/api/loan-categories/[id)]



Account Transactions:

- CREATE: POST [http://localhost:3000/api/account-transactions](http://localhost:3000/api/account-transactions)
- READ (all): GET [http://localhost:3000/api/account-transactions](http://localhost:3000/api/account-transactions)
- READ (single): GET [http://localhost:3000/api/account-transactions/[id](http://localhost:3000/api/account-transactions/[id)]
- UPDATE: PUT [http://localhost:3000/api/account-transactions/[id](http://localhost:3000/api/account-transactions/[id)]
- DELETE: DELETE [http://localhost:3000/api/account-transactions/[id](http://localhost:3000/api/account-transactions/[id)]



Transaction Types:

- CREATE: POST [http://localhost:3000/api/transaction-types](http://localhost:3000/api/transaction-types)
- READ (all): GET [http://localhost:3000/api/transaction-types](http://localhost:3000/api/transaction-types)
- READ (single): GET [http://localhost:3000/api/transaction-types/[id](http://localhost:3000/api/transaction-types/[id)]
- UPDATE: PUT [http://localhost:3000/api/transaction-types/[id](http://localhost:3000/api/transaction-types/[id)]
- DELETE: DELETE [http://localhost:3000/api/transaction-types/[id](http://localhost:3000/api/transaction-types/[id)]



Bank Accounts:

- CREATE: POST [http://localhost:3000/api/bank-accounts](http://localhost:3000/api/bank-accounts)
- READ (all): GET [http://localhost:3000/api/bank-accounts](http://localhost:3000/api/bank-accounts)
- READ (single): GET [http://localhost:3000/api/bank-accounts/[id](http://localhost:3000/api/bank-accounts/[id)]
- UPDATE: PUT [http://localhost:3000/api/bank-accounts/[id](http://localhost:3000/api/bank-accounts/[id)]
- DELETE: DELETE [http://localhost:3000/api/bank-accounts/[id](http://localhost:3000/api/bank-accounts/[id)]


#Backup & Restore
AbGOc8lwhYZ2

- pg_dump -Fc -v -h ep-rough-field-a4lz1wat-pooler.us-east-1.aws.neon.tech -U default -d verceldb -f C:\Users\TAZAMA.CO.ZM\Documents\backup1.dump

- pg_restore -v --no-owner --no-acl -d postgresql://neondb_owner:npg_vwLaBg5z0rPO@ep-holy-math-a5hxsgn6-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require C:\Users\TAZAMA.CO.ZM\Documents\backup1.dump